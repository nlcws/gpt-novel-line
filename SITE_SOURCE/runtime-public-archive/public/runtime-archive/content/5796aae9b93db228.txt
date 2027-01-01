"""Thin manager-side bridge. No duplicated broker or connector implementation.
Explicitly selected current C is a trusted development input; hashes alone do not authenticate it.
"""
import json, subprocess, sys, tempfile, zipfile
from pathlib import Path
from project_connection import entries, sha, require
OPS=frozenset(('INSPECT_KEYS','BUILD_KEYS','EXTERNAL_REQUEST','PAPER_RAM_READ','PROJECT_SEARCH','PKDB_ACCESS','SOURCE_MATERIALIZE'))
def resource_action(runtime,project,operation,params=None):
    require(runtime in ('BL90','IM80','KOUSEI_KOUBOU') and isinstance(project,str) and bool(project.strip()) and operation in OPS,'RESOURCE_ACTION_INVALID')
    if params is None:params={}
    require(isinstance(params,dict),'RESOURCE_PARAMS_INVALID')
    return dict(actionType='PROJECT_RESOURCE_ACCESS',runtimeId=runtime,projectId=project,operation=operation,params=params)
def invoke_resource(connection,control,operation,params=None,keys=()):
    action=resource_action(connection['runtime_id'],connection['project_id'],operation,params)
    control=Path(control);raw=control.read_bytes();require(sha(raw)==connection['control']['archive_sha256'],'C_CHANGED_AFTER_CONNECTION')
    es=entries(control);require(sha(control.read_bytes())==sha(raw),'C_CHANGED_DURING_RESOURCE_READ')
    dispatch=json.loads(es['00_READ_FIRST/RUNTIME_DIRECT_DISPATCH.json']);route=dispatch.get('resource_access')
    if route is None:return dict(decision='OPTIONAL_BROKER_UNAVAILABLE',reason='NO_RESOURCE_ROUTE',runtimeBootAllowed=True,actualHostActionPerformed=False)
    try:
        require(route['action_type']==action['actionType'] and action['runtimeId'] in route['supported_runtime_ids'],'RESOURCE_ROUTE_INVALID')
        host=route['host_entrypoint']; matches=[v for v in route['files'].values() if v['path']==host];require(len(matches)==1 and sha(es[host])==matches[0]['sha256'],'RESOURCE_HOST_SHA_MISMATCH')
        for v in route['files'].values():require(sha(es[v['path']])==v['sha256'],'RESOURCE_ROUTE_SHA_MISMATCH')
        with tempfile.TemporaryDirectory() as tmp:
            t=Path(tmp);entry=t/'resource_host.py';entry.write_bytes(es[host]);a=t/'action.json';a.write_text(json.dumps(action),encoding='utf-8');c=t/'000_C.zip';c.write_bytes(raw)
            cmd=[sys.executable,str(entry),'--c',str(c),'--runtime',action['runtimeId'],'--project',action['projectId'],'--action',str(a)]
            for p in keys:cmd+=['--keys',str(p)]
            result=subprocess.run(cmd,capture_output=True,text=True,timeout=45);out=json.loads(result.stdout)
            require(result.returncode in (0,2) and isinstance(out,dict),'RESOURCE_HOST_RESULT_INVALID')
            return out
    except (ValueError,KeyError,TypeError,OSError,subprocess.SubprocessError) as e:return dict(decision='OPTIONAL_RESOURCE_REJECTED',reason=str(e),runtimeBootAllowed=True,actualHostActionPerformed=False)
