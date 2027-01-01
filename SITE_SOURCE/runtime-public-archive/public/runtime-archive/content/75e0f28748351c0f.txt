#!/usr/bin/env python3
"""Optional DS90 Paper RAM request adapter. No network, core import or canon authority."""
from __future__ import annotations
import argparse, copy, hashlib, json, re, sys
from pathlib import Path
from ds90_design_workspace_lifecycle import validate_workspace
from ds90_design_review_continuation import load_review_journal
from ds90_design_live_state import LiveStop

SCHEMA = 'DS90_PAPER_RAM_v002'
HEADING = '## DS90 WORK RAM'
ID = re.compile(r'^[A-Za-z0-9][A-Za-z0-9_.:-]{0,159}$')
FIELDS = {'current','next','instruction','decisions','conditions','holds','references','workspace','rally_observation'}
MAX_BYTES = 120_000  # local candidate safety limit, not a provider limit

def require(ok, reason):
    if not ok: raise LiveStop(reason)

def raw(obj):
    return json.dumps(obj, ensure_ascii=False, sort_keys=True, separators=(',', ':'), allow_nan=False)

def digest(obj):
    return hashlib.sha256(raw(obj).encode()).hexdigest()

def ident(value):
    return isinstance(value, str) and ID.fullmatch(value) is not None

def result(status, **kwargs):
    return dict(status=status, normal_runtime_unaffected=True, actual_host_action=False,
                external_write_performed=False, canon=False, pkdb_commit=False, **kwargs)

def resolve(keys, project):
    """Only stable Project-owned exact Paper IDs; v002 shared paper is never a RAM target."""
    if keys is None: return result('OPTIONAL_RESOURCE_NOT_CONFIGURED')
    try:
        require(ident(project) and isinstance(keys,dict) and keys.get('project_id')==project,'PROJECT_ID_MISMATCH')
        require(set(keys)=={'schema_version','project_id','services'},'KEY_SHAPE_INVALID')
        services=keys['services']; require(isinstance(services,dict) and set(services)=={'paper','dropbox','notion','slack'},'SERVICE_SET_INVALID')
        p=services['paper']; require(isinstance(p,dict) and type(p.get('enabled')) is bool,'PAPER_CONFIG_INVALID')
        if keys['schema_version']=='PROJECT_EXTERNAL_KEYS_v002':
            require(set(p)=={'enabled','document_id'},'LEGACY_PAPER_SHAPE_INVALID')
            return result('LEGACY_SHARED_PAPER_ONLY' if p['enabled'] else 'OPTIONAL_RESOURCE_DISABLED')
        require(keys['schema_version']=='PROJECT_EXTERNAL_KEYS_v003','KEY_SCHEMA_INVALID')
        require(set(p)=={'enabled','shared_document_id','runtime_documents'},'PAPER_CONFIG_INVALID')
        docs=p['runtime_documents']; shared=p['shared_document_id']
        require(isinstance(docs,dict) and all(ident(k) and ident(v) for k,v in docs.items()),'PAPER_RUNTIME_MAP_INVALID')
        require(shared is None or ident(shared),'SHARED_PAPER_ID_INVALID')
        require(len(set(docs.values()))==len(docs) and shared not in docs.values(),'PAPER_LOCATOR_COLLISION')
        if not p['enabled']:
            require(not docs and shared is None,'DISABLED_PAPER_HAS_LOCATOR')
            return result('OPTIONAL_RESOURCE_DISABLED')
        if 'DS90' not in docs: return result('OPTIONAL_RESOURCE_NOT_CONFIGURED')
        return result('CONFIGURED', doc_id=docs['DS90'], connection_verified=False)
    except (LiveStop,KeyError,TypeError) as e:
        return result('OPTIONAL_RESOURCE_CONFIG_REJECTED',reason=str(e))

def workspace_pointer(ws, project, locator=None):
    """Either retain exact workspace inline or point at a separately retained artifact."""
    validate_workspace(ws,project_key=project)
    load_review_journal(ws,project_key=project)
    out={'sha256':digest(ws),'stage_revision':ws['stage_revision'],'stage_sha256':ws['stage_sha256']}
    if locator is None: out['inline']=copy.deepcopy(ws)
    else:
        require(isinstance(locator,str) and locator.strip()==locator and bool(locator) and len(locator)<=1024,'WORKSPACE_LOCATOR_INVALID')
        out['locator']=locator
    return out

def restore_workspace(pointer, project, supplied=None):
    require(isinstance(pointer,dict),'WORKSPACE_POINTER_INVALID')
    require(set(pointer) in ({'sha256','stage_revision','stage_sha256','inline'},{'sha256','stage_revision','stage_sha256','locator'}),'WORKSPACE_POINTER_SHAPE')
    ws=pointer.get('inline',supplied)
    require(ws is not None,'WORKSPACE_ARTIFACT_REQUIRED')
    validate_workspace(ws,project_key=project,expected_revision=pointer['stage_revision'],expected_sha256=pointer['stage_sha256'])
    load_review_journal(ws,project_key=project)
    require(digest(ws)==pointer['sha256'],'WORKSPACE_FULL_DIGEST_MISMATCH')
    return copy.deepcopy(ws)

def empty(project):
    require(ident(project),'PROJECT_ID_INVALID')
    return {'schema_version':SCHEMA,'project_id':project,'runtime_id':'DS90','work':None}

def validate_pointer(p, project):
    if p is None: return
    require(isinstance(p,dict),'WORKSPACE_POINTER_INVALID')
    require(set(p) in ({'sha256','stage_revision','stage_sha256','inline'},{'sha256','stage_revision','stage_sha256','locator'}),'WORKSPACE_POINTER_SHAPE')
    require(type(p['stage_revision']) is int and p['stage_revision']>=0 and all(isinstance(p[k],str) and re.fullmatch(r'[a-f0-9]{64}',p[k]) for k in ('sha256','stage_sha256')),'WORKSPACE_POINTER_INVALID')
    if 'inline' in p: restore_workspace(p,project)
    else: require(isinstance(p['locator'],str) and p['locator'].strip()==p['locator'] and bool(p['locator']) and len(p['locator'])<=1024,'WORKSPACE_LOCATOR_INVALID')

def validate(state, project):
    require(isinstance(state,dict) and set(state)=={'schema_version','project_id','runtime_id','work'} and state['schema_version']==SCHEMA and state['project_id']==project and state['runtime_id']=='DS90','RAM_IDENTITY_OR_SCHEMA_INVALID')
    require(len(raw(state).encode())<=MAX_BYTES,'RAM_LOCAL_SIZE_LIMIT')
    slot=state['work']
    if slot is None: return state
    require(isinstance(slot,dict) and set(slot)==FIELDS|{'previous','revision','history'},'WORK_SLOT_INVALID')
    require(type(slot['revision']) is int and slot['revision']>=1 and isinstance(slot['history'],list) and 1<=len(slot['history'])<=5,'WORK_REVISION_INVALID')
    for field in ('previous','current','next','instruction'):
        require(slot[field] is None or isinstance(slot[field],str),'RAM_TEXT_INVALID')
    for field in ('decisions','conditions','holds','references'):
        require(isinstance(slot[field],list) and all(isinstance(v,str) for v in slot[field]),'RAM_LIST_INVALID')
    observation=slot['rally_observation']
    require(observation is None or isinstance(observation,dict) and set(observation)=={'thread_id','count'} and ident(observation['thread_id']) and (observation['count'] is None or type(observation['count']) is int and 0<=observation['count']<=50),'RALLY_OBSERVATION_INVALID')
    ids=[]
    for i,h in enumerate(slot['history']):
        require(isinstance(h,dict) and set(h)=={'event_id','revision','current','next','patch_sha256'} and ident(h['event_id']) and h['revision']==slot['revision']-len(slot['history'])+i+1 and all(h[k] is None or isinstance(h[k],str) for k in ('current','next')) and isinstance(h['patch_sha256'],str) and re.fullmatch(r'[a-f0-9]{64}',h['patch_sha256']),'RAM_HISTORY_INVALID')
        ids.append(h['event_id'])
    require(len(set(ids))==len(ids),'RAM_DUPLICATE_EVENT')
    validate_pointer(slot['workspace'],project)
    return state


def propose(state, project, expected_revision, event_id, patch):
    validate(state,project)
    require(ident(event_id) and type(expected_revision) is int and expected_revision>=0 and isinstance(patch,dict) and bool(patch) and set(patch)<=FIELDS,'RAM_PATCH_INVALID')
    old=state['work']
    if old:
        for h in old['history']:
            if h['event_id']==event_id:
                require(h['patch_sha256']==digest(patch) and expected_revision==h['revision']-1,'EVENT_REPLAY_CHANGED')
                return None
        require(expected_revision==old['revision'],'RAM_STALE_WORK_REVISION')
        slot=copy.deepcopy(old)
    else:
        require(expected_revision==0,'NEW_WORK_REVISION_REQUIRED')
        slot={k:None for k in FIELDS}
        slot.update({k:[] for k in ('decisions','conditions','holds','references')})
        slot.update(previous=None,revision=0,history=[])
    if slot['workspace'] is not None and 'workspace' in patch:
        require(patch['workspace'] is not None,'WORKSPACE_CLEAR_REQUIRES_SEPARATE_ACTION')
        validate_pointer(patch['workspace'],project)
        require(patch['workspace']['stage_revision']>=slot['workspace']['stage_revision'],'WORKSPACE_REVISION_REGRESSION')
        if patch['workspace']['stage_revision']==slot['workspace']['stage_revision']:
            require(patch['workspace']['stage_sha256']==slot['workspace']['stage_sha256'],'WORKSPACE_STAGE_CONFLICT')
    slot['previous']=slot['current'] if 'current' in patch and patch['current']!=slot['current'] else slot['previous']
    slot.update(copy.deepcopy(patch)); slot['revision']+=1
    slot['history']=(slot['history']+[dict(event_id=event_id,revision=slot['revision'],current=slot['current'],next=slot['next'],patch_sha256=digest(patch))])[-5:]
    out=copy.deepcopy(state); out['work']=slot
    return validate(out,project)

def parse_doc(document, doc_id, project):
    require(isinstance(document,dict) and document.get('docId')==doc_id and isinstance(document.get('revision'),str) and bool(document['revision']),'PAPER_DOC_OR_REVISION_MISMATCH')
    lines=document.get('sectionLines'); require(isinstance(lines,list),'PAPER_BODY_NOT_READ')
    heads=[x for x in lines if isinstance(x,dict) and x.get('markdown')==HEADING]
    require(len(heads)==1,'PAPER_RAM_SECTION_NOT_UNIQUE')
    sid=heads[0].get('sectionId'); require(isinstance(sid,str) and bool(sid),'PAPER_SECTION_ID_MISSING')
    rows=[x for x in lines if isinstance(x,dict) and x.get('sectionId')==sid and type(x.get('sectionLine')) is int and x['sectionLine']>0 and isinstance(x.get('markdown'),str) and x['markdown'].strip()]
    require(len(rows)==1,'PAPER_RAM_BODY_NOT_UNIQUE')
    row=rows[0]
    try: state=json.loads(row['markdown'])
    except ValueError as e: raise LiveStop('PAPER_RAM_JSON_INVALID') from e
    return validate(state,project), row

def select_target(keys, project, mode='default', separate_doc_id=None, explicit=False):
    require(ident(project),'PROJECT_ID_INVALID')
    require(mode in ('default','instant','separate','off'),'PAPER_MODE_INVALID')
    if mode=='off': return result('OPTIONAL_RESOURCE_DISABLED')
    cfg=resolve(keys,project)
    if mode=='default':
        require(separate_doc_id is None,'DEFAULT_PAPER_OVERRIDE_FORBIDDEN')
        return cfg
    require(explicit is True,'PAPER_SEPARATION_REQUIRES_USER_DIRECTION')
    require(cfg['status']!='OPTIONAL_RESOURCE_CONFIG_REJECTED','PAPER_CONFIG_REJECTED')
    if separate_doc_id is None: return result('SEPARATE_PAPER_NOT_PROVISIONED')
    require(ident(separate_doc_id),'PAPER_ID_INVALID')
    # Never repurpose an already registered document (including v002 shared Paper).
    p=(keys or {}).get('services',{}).get('paper',{})
    registered={p.get('document_id'),p.get('shared_document_id'),*p.get('runtime_documents',{}).values()}
    require(separate_doc_id not in registered,'SEPARATE_PAPER_COLLISION')
    return result('CONFIGURED',doc_id=separate_doc_id,connection_verified=False)


def read_request(keys,project,phase='boot',mode='default',separate_doc_id=None,explicit=False):
    require(phase in ('boot','work','visit'),'PAPER_PHASE_INVALID')
    # Boot always checks the ordinary configured Paper only. Explicit overrides
    # are applied after work starts; a visit must not switch home RAM.
    if phase in ('boot','visit'):
        mode='default'; separate_doc_id=None; explicit=False
    cfg=select_target(keys,project,mode,separate_doc_id,explicit)
    if cfg['status']!='CONFIGURED': return cfg
    return result('READ_REQUEST',host_capability='dropbox.paper_read_document',args={'docRef':cfg['doc_id']})


def create_request(keys,project,title,phase='boot',mode='default',explicit=False):
    require(phase=='work','PAPER_MUTATION_OUTSIDE_WORK')
    require(mode in ('instant','separate') and explicit is True,'PAPER_CREATE_REQUIRES_USER_DIRECTION')
    require(isinstance(title,str) and title.strip()==title and bool(title),'PAPER_TITLE_REQUIRED')
    select_target(keys,project,mode,explicit=explicit)
    return result('CREATE_PROPOSAL',host_capability='dropbox.paper_create_document',args={'title':title},runtimeWriteAuthorized=False,hostMustVerifyExplicitUserApproval=True)


def initialize(keys,project,document,phase='boot',mode='default',separate_doc_id=None,explicit=False):
    require(phase=='work','PAPER_MUTATION_OUTSIDE_WORK')
    cfg=select_target(keys,project,mode,separate_doc_id,explicit)
    if cfg['status']!='CONFIGURED': return cfg
    require(isinstance(document,dict) and document.get('docId')==cfg['doc_id'] and isinstance(document.get('revision'),str) and bool(document['revision']),'PAPER_DOC_OR_REVISION_MISMATCH')
    lines=document.get('sectionLines')
    require(isinstance(lines,list) and all(isinstance(x,dict) and isinstance(x.get('markdown'),str) and not x['markdown'].strip() for x in lines),'PAPER_NOT_CONFIRMED_EMPTY')
    state=empty(project)
    return result('INITIALIZE_PROPOSAL',host_capability='dropbox.paper_apply_markdown',base_revision=document['revision'],args={'docRef':cfg['doc_id'],'baseRevision':document['revision'],'bodyMarkdown':HEADING+'\n'+raw(state)},expected_state_sha256=digest(state),runtimeWriteAuthorized=False,hostMustVerifyExplicitUserApproval=True)


def prepare(keys,project,document,expected_revision,event_id,patch,phase='boot',mode='default',separate_doc_id=None,explicit=False):
    require(phase=='work','PAPER_MUTATION_OUTSIDE_WORK')
    cfg=select_target(keys,project,mode,separate_doc_id,explicit)
    if cfg['status']!='CONFIGURED': return cfg
    state,row=parse_doc(document,cfg['doc_id'],project)
    new=propose(state,project,expected_revision,event_id,patch)
    if new is None: return result('NOOP_REPLAY')
    require(row.get('readonly') is not True and isinstance(row.get('receipt'),str) and bool(row['receipt']),'PAPER_LINE_RECEIPT_REQUIRED')
    return result('UPDATE_PROPOSAL',host_capability='dropbox.paper_edit_content',base_revision=document['revision'],args={'docRef':cfg['doc_id'],'updateLines':[{'sectionId':row['sectionId'],'sectionLine':row['sectionLine'],'receipt':row['receipt'],'markdown':raw(new)}]},expected_state_sha256=digest(new),runtimeWriteAuthorized=False,hostMustVerifyExplicitUserApproval=True)


def verify(keys,project,document,expected_state_sha256,base_revision,mode='default',separate_doc_id=None,explicit=False):
    cfg=select_target(keys,project,mode,separate_doc_id,explicit)
    if cfg['status']!='CONFIGURED': return cfg
    state,_=parse_doc(document,cfg['doc_id'],project)
    require(document['revision']!=base_revision and digest(state)==expected_state_sha256,'PAPER_READBACK_MISMATCH')
    return result('READBACK_MATCH',remote_state_matches=True,revision=document['revision'])

def resume_work(keys, project, document, phase='boot', mode='default',
                separate_doc_id=None, explicit=False, supplied_workspace=None,
                local_workspace=None):
    """Read the existing work snapshot; never select a winner on conflicting local state."""
    require(phase=='work','PAPER_RESUME_OUTSIDE_WORK')
    cfg=select_target(keys,project,mode,separate_doc_id,explicit)
    if cfg['status']!='CONFIGURED': return cfg
    state,_=parse_doc(document,cfg['doc_id'],project)
    work=state['work']; ws=None
    if local_workspace is not None:
        validate_workspace(local_workspace,project_key=project)
        load_review_journal(local_workspace,project_key=project)
    if work and work['workspace'] is not None:
        ws=restore_workspace(work['workspace'],project,supplied_workspace)
        require(local_workspace is None or digest(local_workspace)==digest(ws),
                'LOCAL_AND_PAPER_WORKSPACE_DIFFER_RECONCILE_FIRST')
    elif local_workspace is not None:
        ws=copy.deepcopy(local_workspace)
    # Do not expose an actionable rally counter; observation remains on Paper.
    memo=None if work is None else {k:copy.deepcopy(v) for k,v in work.items()
                                   if k not in ('workspace','rally_observation')}
    return result('WORK_RAM_READ',work=memo,workspace=ws,
                  workspace_origin=('PAPER_VERIFIED_SNAPSHOT' if work and work['workspace'] is not None
                                    else 'LOCAL' if ws is not None else 'NONE'),
                  expected_work_revision=0 if work is None else work['revision'],
                  paper_revision=document['revision'],global_freshness_proved=False)


def checkpoint_work(keys, project, document, expected_revision, patch,
                    phase='boot', mode='default', separate_doc_id=None,
                    explicit=False, workspace=None, workspace_locator=None):
    """Translate a normal work checkpoint into the existing addressed update proposal."""
    require(phase=='work','PAPER_MUTATION_OUTSIDE_WORK')
    cfg=select_target(keys,project,mode,separate_doc_id,explicit)
    if cfg['status']!='CONFIGURED': return cfg
    state,_=parse_doc(document,cfg['doc_id'],project)
    require(isinstance(patch,dict) and set(patch)<=FIELDS-{'workspace','rally_observation'},
            'WORK_CHECKPOINT_FIELDS_INVALID')
    changes=copy.deepcopy(patch)
    require(workspace is not None or workspace_locator is None,'WORKSPACE_ARTIFACT_REQUIRED')
    if workspace is not None:
        changes['workspace']=workspace_pointer(workspace,project,workspace_locator)
    require(type(expected_revision) is int and expected_revision>=0,'RAM_PATCH_INVALID')
    work=state['work']; current_revision=0 if work is None else work['revision']
    event_id='WORK-'+digest({'project':project,'revision':expected_revision,'patch':changes})
    if current_revision==expected_revision:
        if not changes or (work is not None and all(work[k]==v for k,v in changes.items())):
            return result('NOOP_UNCHANGED')
    # Replay uses the same derived event ID; stale non-replay requests are refused.
    return prepare(keys,project,document,expected_revision,event_id,changes,
                   phase,mode,separate_doc_id,explicit)


def main():
    p=argparse.ArgumentParser(description=__doc__); p.add_argument('request',type=Path); a=p.parse_args()
    try:
        r=json.loads(a.request.read_text(encoding='utf-8')); action=r.pop('action')
        handlers={'resolve':resolve,'read':read_request,'resume_work':resume_work,'checkpoint_work':checkpoint_work,'initial_state':empty,'create':create_request,'initialize':initialize,'prepare':prepare,'verify':verify,'restore_workspace':restore_workspace,'workspace_pointer':workspace_pointer,'parse':parse_doc}
        require(action in handlers,'UNKNOWN_OPTIONAL_RAM_ACTION')
        out=handlers[action](**r)
        print(json.dumps(out,ensure_ascii=False,indent=2)); return 0
    except (LiveStop,ValueError,TypeError,KeyError,OSError) as e:
        print(json.dumps(result('OPTIONAL_RAM_HOLD',reason=str(e)),ensure_ascii=False)); return 2
if __name__=='__main__': sys.exit(main())
