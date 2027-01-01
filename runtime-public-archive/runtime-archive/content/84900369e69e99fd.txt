import { validateUpstreamCardTagInheritance } from "./upstreamTagInheritance.js";
import { validateShelfPointer } from "../indexing/validator.js";
const issue=(code,path,message)=>({code,path,message,decision:"STOP",nonOverrideable:true});
const sha=/^[a-f0-9]{64}$/;
const badTag=x=>typeof x!=="string"||!x.trim()||x.length>128||/[\u0000-\u001f]/.test(x);

// No tag inference. A binding records the item's relation to one SOURCE artifact.
// A pending artifact is NOT a committed DB record or a verified hash.
export function validateDesignTagBindings(operation, request) {
  // PACK_CUTOUT reaches this gate only through DS90_MINIMUM_FALLBACK; normal SP00 delegation returns earlier.
  if(!["CHECK","CARD","CARD_TEST","SINGLE_EPISODE_PROFILE_GATE","EPISODE_PACK","PACK_CUTOUT"].includes(operation))
    return {decision:"PASS",moduleId:"DS90_TAG_DB_BINDING_GATE",issues:[],queue:null};
  const change=request?.designerChangeSet;
  const records=Array.isArray(change?.registrations)?change.registrations:[];
  const modified=Array.isArray(change?.modifications)?change.modifications:[];
  const issues=[];
  if(change?.modifies_existing_items!=null && typeof change.modifies_existing_items!=="boolean")
    issues.push(issue("TAG_MODIFICATION_STATE_INVALID","designerChangeSet.modifies_existing_items","boolean required when supplied"));
  if(change?.modifies_existing_items===true && modified.length===0)
    issues.push(issue("MODIFIED_ITEM_TAG_LINK_REQUIRED","designerChangeSet.modifications","modified items must be individually tagged and linked"));
  if(change?.modifies_existing_items===false && modified.length>0)
    issues.push(issue("MODIFIED_ITEM_STATE_MISMATCH","designerChangeSet.modifies_existing_items","declared no modifications but modified items supplied"));
  if(change?.modifications!=null && !Array.isArray(change.modifications))
    issues.push(issue("TAG_MODIFICATIONS_INVALID","designerChangeSet.modifications","must be array"));
  const cardLink=operation==="CARD" ? validateUpstreamCardTagInheritance(request) : {issues:[],binding:null};
  issues.push(...cardLink.issues);
  const ids=new Set();
  const out=[];
  for(const [kind,arr] of [["registrations",records],["modifications",modified]]) {
    arr.forEach((item,i)=>{
      const base=`designerChangeSet.${kind}[${i}]`;
      const id=item?.item_id;
      if(typeof id!=="string" || !id.trim() || ids.has(id)) issues.push(issue("TAG_ITEM_ID_INVALID",base+".item_id","unique item ID required"));
      if(typeof id==="string") ids.add(id);
      // Every design item already has upstream terms. Never generate DB tags from CARD.
      const tags=item?.search_terms;
      if(!Array.isArray(tags)||tags.length===0||tags.some(badTag)||new Set(tags).size!==tags.length)
        issues.push(issue("DESIGN_TAGS_REQUIRED",base+".search_terms","explicit unique nonempty tags are mandatory"));
      const link=item?.db_link;
      if(!link||typeof link!=="object"||Array.isArray(link)) {
        issues.push(issue("DESIGN_DB_LINK_REQUIRED",base+".db_link","SOURCE locator binding required")); return;
      }
      issues.push(...validateShelfPointer(link.source_locator,base+".db_link.source_locator").map(x=>issue(x.code,x.path,x.message)));
      const role=link.source_role ?? item.source_role ?? null;
      if(role!==null && !["PRIMARY","SECONDARY","USER_DECLARATION","DERIVED"].includes(role))
        issues.push(issue("DESIGN_DB_SOURCE_ROLE_INVALID",base+".db_link.source_role","SOURCE role must use an existing PKDB enum"));
      const aliases=item.source_aliases ?? [];
      if(!Array.isArray(aliases) || aliases.some(badTag) || new Set(aliases).size!==aliases.length)
        issues.push(issue("DESIGN_DB_ALIASES_INVALID",base+".source_aliases","source aliases must be explicit safe unique strings"));
      const status=link.state;
      if(!["PENDING_ARTIFACT","PENDING_COMMIT"].includes(status))
        issues.push(issue("DESIGN_DB_STATE_INVALID",base+".db_link.state","cannot claim registered; pending state required until real COMMIT evidence"));
      if(status==="PENDING_COMMIT" && !sha.test(link.source_sha256??""))
        issues.push(issue("DESIGN_DB_SHA_REQUIRED",base+".db_link.source_sha256","SHA required before commit queue"));
      if(status==="PENDING_ARTIFACT" && link.source_sha256!=null)
        issues.push(issue("DESIGN_DB_PREMATURE_HASH",base+".db_link.source_sha256","unverified artifact must not claim SHA"));
      out.push({item_id:id,search_terms:Array.isArray(tags)?[...tags]:[],
        source_locator:link.source_locator??null,source_sha256:link.source_sha256??null,
        state:status,record_status:"NOT_COMMITTED",kind,source_role:role,source_aliases:Array.isArray(aliases)?[...aliases]:[]});
    });
  }
  const missingChange=change==null && ["CARD","EPISODE_PACK","CHECK","CARD_TEST","SINGLE_EPISODE_PROFILE_GATE"].includes(operation);
  // The legacy NEW_ITEM_REGISTRATION_GATE already blocks missing change sets.
  return {decision:issues.length?"STOP":"PASS",moduleId:"DS90_TAG_DB_BINDING_GATE",issues,
    queue:issues.length?null:{schema_version:"DS90_TAG_LINK_QUEUE_v001",state:"UNCOMMITTED",
       items:out.map(item=>item.item_id===cardLink.binding?.search_id
         ? {...item,card_search_id:cardLink.binding.search_id,card_search_index:cardLink.binding.search_index,
              source_aliases:[...new Set([...(item.source_aliases??[]),...cardLink.binding.aliases])],upstream_card_tags_verified:true} : item)}};
}
