import {createHash} from 'node:crypto';

// In a verified project context, resolve the current *provided workspace snapshot*
// for the sole PROJECT_SEARCH entrypoint. A workspace is host/session context,
// not persistent Runtime memory and not proof of the latest state outside that context.
const problem=(code,path,message)=>({code,path,message,decision:'STOP',nonOverrideable:true});
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const text=x=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=160;
const sha=/^[0-9a-f]{64}$/;
function canonical(x){
  if(Array.isArray(x))return x.map(canonical);
  if(object(x))return Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])]));
  return x;
}
export function workspaceStageDigest(stage){
  return createHash('sha256').update(JSON.stringify(canonical(stage)),'utf8').digest('hex');
}
export function resolveProjectDesignWorkspace(request){
  const ws=request?.externalContext?.designWorkspace;
  if(ws===undefined)return {request,issues:[],binding:null};
  const fail=(code,path,message)=>({request:null,issues:[problem(code,path,message)],binding:null});
  if(request?.operation!=='PROJECT_SEARCH')
    return fail('WORKSPACE_SEARCH_ROUTE_ONLY','operation','workspace binding is only available within PROJECT_SEARCH');
  if(Object.hasOwn(request,'designLiveState'))
    return fail('WORKSPACE_AMBIGUOUS_STAGE','designLiveState','do not supply an explicit designLiveState and a workspace stage together');
  if(!object(ws)||ws.schema_version!=='DS90_DESIGN_WORKSPACE_v001'||!text(ws.project_key)||
    !object(ws.current_stage)||!Number.isInteger(ws.stage_revision)||ws.stage_revision<0||
    !sha.test(ws.stage_sha256??''))
    return fail('WORKSPACE_SCHEMA_INVALID','externalContext.designWorkspace','schema, project, current stage, revision and digest are required');
  if(request.externalContext?.present!==true || !text(request.externalContext.projectKey) ||
    ws.project_key!==request.externalContext.projectKey || ws.current_stage.project_key!==ws.project_key)
    return fail('WORKSPACE_PROJECT_MISMATCH','externalContext.designWorkspace.project_key','the workspace and stage must belong to the mounted project');
  if(ws.current_stage.revision!==ws.stage_revision ||
    (request.externalContext.designStageRevision!==undefined&&request.externalContext.designStageRevision!==ws.stage_revision))
    return fail('WORKSPACE_REVISION_MISMATCH','externalContext.designWorkspace.stage_revision','workspace and stage revisions do not match');
  let actual;
  try{actual=workspaceStageDigest(ws.current_stage);}catch{
    return fail('WORKSPACE_STAGE_INVALID','externalContext.designWorkspace.current_stage','stage cannot be hashed');
  }
  if(actual!==ws.stage_sha256)
    return fail('WORKSPACE_STAGE_HASH_MISMATCH','externalContext.designWorkspace.stage_sha256','workspace snapshot has changed since its digest was recorded');
  // Optional v0435 review receipts do not influence tag search. Still reject
  // tampered portable journal envelopes before accepting a workspace.
  if(Object.hasOwn(ws,'source_review_journal') || Object.hasOwn(ws,'source_review_journal_sha256')){
    const journal=ws.source_review_journal;
    if(!object(journal)||journal.schema_version!=='DS90_SOURCE_REVIEW_JOURNAL_v001'||
       journal.project_key!==ws.project_key||journal.stage_sha256!==actual||
       journal.semantic_completeness_proved!==false||journal.db_mutated!==false||
       !Array.isArray(journal.records)||!Array.isArray(journal.history)||
       !sha.test(ws.source_review_journal_sha256??''))
      return fail('WORKSPACE_REVIEW_JOURNAL_SCHEMA_INVALID','externalContext.designWorkspace.source_review_journal','source review receipts must remain bound to the workspace stage');
    if(workspaceStageDigest(journal)!==ws.source_review_journal_sha256)
      return fail('WORKSPACE_REVIEW_JOURNAL_HASH_MISMATCH','externalContext.designWorkspace.source_review_journal_sha256','source review receipts were modified');
  }

  return {issues:[],request:{...request,designLiveState:ws.current_stage,
    externalContext:{...request.externalContext,designStageRevision:ws.stage_revision}},
    binding:{source:'CURRENT_DESIGN_WORKSPACE',revision:ws.stage_revision,
      stage_sha256:actual,host_global_latest_verified:false,persistent_storage_verified:false}};
}
