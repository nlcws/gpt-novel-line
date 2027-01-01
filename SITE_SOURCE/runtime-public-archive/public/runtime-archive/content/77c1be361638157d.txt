// DS90 v0418: design tags are authoritative; CARD can opt into subset projection.
// The downstream card may not create, add, or overwrite tags in a PKDB SOURCE queue.
const issue = (code, path, message) => ({code,path,message,decision:"STOP",nonOverrideable:true});
const valid = x => typeof x === "string" && !!x.trim() && x === x.trim() && x.length <= 128 && !/[\u0000-\u001f]/.test(x);
const unique = values => new Set(values).size === values.length;

function readCardTags(value, path, issues, {required=false}={}) {
  if (!Array.isArray(value) || (required && !value.length)) {
    issues.push(issue("CARD_TAG_LIST_REQUIRED",path,"card tag field must be an explicit array"));
    return [];
  }
  if (value.some(x=>!valid(x)) || !unique(value))
    issues.push(issue("CARD_TAG_LIST_INVALID",path,"card tags must be safe and unique within each field"));
  return value.filter(valid);
}

export function validateUpstreamCardTagInheritance(request) {
  const card=request?.card;
  const changes=request?.designerChangeSet;
  const issues=[];
  if (!card || typeof card !== "object" || Array.isArray(card))
    return {issues:[issue("CARD_TAG_HEADER_MISSING","card","card object required")],binding:null};
  const searchId=card.searchId;
  if (!valid(searchId)) issues.push(issue("CARD_SEARCH_ID_REQUIRED","card.searchId","card search ID required"));
  if (!valid(card.tagShelf)) issues.push(issue("CARD_TAG_SHELF_REQUIRED","card.tagShelf","card tag shelf required"));
  if (typeof card.searchIndex!=="string" || !card.searchIndex.trim())
    issues.push(issue("CARD_SEARCH_INDEX_REQUIRED","card.searchIndex","index reference required"));
  else if (valid(searchId) && !card.searchIndex.includes(searchId))
    issues.push(issue("CARD_SEARCH_INDEX_ID_MISMATCH","card.searchIndex","index reference must contain search ID"));

  const related=readCardTags(card.relatedTagShelves??[],"card.relatedTagShelves",issues);
  const searchTags=readCardTags(card.searchTags,"card.searchTags",issues,{required:true});
  const itemRows=card.itemSearchTags??[];
  const itemTags=[];
  if (!Array.isArray(itemRows))
    issues.push(issue("CARD_ITEM_TAG_ROWS_INVALID","card.itemSearchTags","item tag rows must be an array"));
  else {
    const keys=new Set();
    itemRows.forEach((row,i)=>{
      const path=`card.itemSearchTags[${i}]`;
      if (!valid(row?.itemId) || keys.has(row.itemId))
        issues.push(issue("CARD_ITEM_TAG_ID_INVALID",path+".itemId","unique item ID required"));
      else keys.add(row.itemId);
      itemTags.push(...readCardTags(row?.tags,path+".tags",issues,{required:true}));
    });
  }
  // Repeated use of one upstream tag in different card sections is permitted.
  const cardTags=[...new Set([...(valid(card.tagShelf)?[card.tagShelf]:[]),...related,...searchTags,...itemTags])];
  const entries=[...(Array.isArray(changes?.registrations)?changes.registrations:[]),
                 ...(Array.isArray(changes?.modifications)?changes.modifications:[])];
  const matches=entries.filter(x=>x?.item_id===searchId);
  if (!valid(searchId) || matches.length!==1)
    issues.push(issue("CARD_UPSTREAM_ITEM_LINK_REQUIRED","designerChangeSet","exactly one upstream design item must match card.searchId"));
  const item=matches.length===1?matches[0]:null;
  if (item) {
    const upstream=item.search_terms;
    if (!Array.isArray(upstream) || !upstream.length || upstream.some(x=>!valid(x)) || !unique(upstream))
      issues.push(issue("UPSTREAM_DESIGN_TAGS_REQUIRED","designerChangeSet.*.search_terms",
        "upstream design tags must exist before CARD; never infer them from the card"));
    else {
      const set=new Set(upstream);
      const subsetApproved=card.cardProjectionMode==="SUBSET" && item.card_tag_policy==="SUBSET_ALLOWED";
      if (cardTags.some(x=>!set.has(x)) || (!subsetApproved && cardTags.length!==upstream.length))
        issues.push(issue("CARD_UPSTREAM_TAG_SET_MISMATCH","card",
          "card must be a verified subset of authored design tags; exact-match legacy unless both sides opt in"));
    }
    if (!item.db_link || !valid(item.db_link.source_locator))
      issues.push(issue("CARD_UPSTREAM_SOURCE_LINK_REQUIRED","designerChangeSet.*.db_link.source_locator",
        "upstream design item requires a SOURCE artifact locator"));
  }
  return {issues,binding:issues.length?null:{
    search_id:searchId,search_index:card.searchIndex,
    source_locator:item.db_link.source_locator,
    // Use original design tags only. Card is a verified projection, not a registration input.
    search_terms:[...item.search_terms],aliases:[searchId],
    state:item.db_link.state,record_status:"NOT_COMMITTED",provenance:"UPSTREAM_DESIGN_ITEM"
  }};
}
