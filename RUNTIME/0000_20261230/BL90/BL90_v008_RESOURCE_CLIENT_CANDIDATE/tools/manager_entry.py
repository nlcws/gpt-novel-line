"""Manager preflight on explicit current ZIPs. No write, DB commit, or host proof."""
import argparse, json, zipfile
from pathlib import Path
from project_connection import resolve, entries, manifest, require, sha, one_suffix

def connect(runtime,project,gates,controls,keys=()):
    result=resolve(runtime,project,gates,controls,[])
    selected=[]
    for g in gates:
        es=entries(g); p=one_suffix(es,'GATE/PROJECT_GATE.json'); gate=json.loads(es[p])
        if gate.get('runtime_id')!=runtime: continue
        base=p[:-len('GATE/PROJECT_GATE.json')]
        ms=[m for m in (base+'MANIFEST.json',base+'99_META/MANIFEST.json') if m in es]
        require(len(ms)==1,'G_MANIFEST_MISSING_OR_AMBIGUOUS')
        m=ms[0]; md=json.loads(es[m]); rows=md['files']
        # Supported G formats: relative to the actual wrapper, or archive-root paths.
        paths=[r['path'] for r in rows]
        for candidates in ([base+x for x in paths],paths):
            if len(candidates)==len(set(candidates)) and set(candidates)==set(es)-{m}:break
        else:raise ValueError('G_MANIFEST_SCOPE')
        for q,r in zip(candidates,rows):require(len(es[q])==r['bytes'] and sha(es[q])==r['sha256'],'G_MANIFEST_HASH:'+q)
        require(sha(g.read_bytes())==result['gate']['archive_sha256'],'G_CHANGED_DURING_READ')
        result['gate']['manifest_count']=len(rows)
        state=gate.get('state_source')
        if isinstance(state,str) and state.startswith('GATE/'):
            result['gate']['state_sha256']=sha(es[base+state]); json.loads(es[base+state])
        result['gate']['state_source']=state
        selected.append(g)
    require(len(selected)==1,'G_SELECTION_CHANGED')
    require(sha(controls[0].read_bytes())==result['control']['archive_sha256'],'C_CHANGED_DURING_READ')
    # Keys v002/v003 are resolved only by the current common C broker. No old key schema fallback.
    from resource_client import invoke_resource
    result['external_keys']=invoke_resource(result,controls[0],'INSPECT_KEYS',keys=keys)
    return result

def main(runtime):
    a=argparse.ArgumentParser();a.add_argument('--project',required=True);a.add_argument('--g',action='append',type=Path,required=True);a.add_argument('--c',action='append',type=Path,required=True);a.add_argument('--keys',action='append',type=Path,default=[]);a.add_argument('--resource',type=Path);x=a.parse_args()
    try:
        r=connect(runtime,x.project,x.g,x.c,x.keys)
        if x.resource:
            from resource_client import invoke_resource
            a=json.loads(x.resource.read_text(encoding='utf8'));require(set(a)=={'operation','params'},'RESOURCE_ACTION_SHAPE')
            if runtime=='BL90' and a['operation'] in ('PROJECT_SEARCH','PKDB_ACCESS','SOURCE_MATERIALIZE'):
                status=(r['gate'].get('db') or {}).get('status')
                require(status=='COMMON_PKDB_ZERO_START_SWITCH_CANDIDATE','BL90_DB_ROUTE_HOLD: unresolved current DB migration status')
            r['resource']=invoke_resource(r,x.c[0],a['operation'],a['params'],x.keys)
        print(json.dumps(r,ensure_ascii=False,indent=2));return 0
    except (ValueError,KeyError,OSError,zipfile.BadZipFile,TypeError) as e:print(json.dumps({'state':'STOP','reason':str(e),'boot_certified':False}));return 2
