#!/usr/bin/env python3
"""Run a KC-local MOUNT_TRANSFER activation gate from the recorded rally.

This tool does not read ChatGPT's hidden counters, auto-run in the background,
replace attachments or claim transfer completion. It executes the MT00
invocation guard through Node, and optionally its full backpack if supplied
with validated transfer evidence. Only a real host workflow can invoke it.
"""
from __future__ import annotations
import argparse, hashlib, io, json, re, subprocess, sys, tempfile, zipfile
from pathlib import Path
import rally_counter as counter

class TriggerError(ValueError): pass

AUTO_AUTHORITY = "USER_PREAUTHORIZED_2026_11_24"


def activation(origin: str, count: int | None, thread_id: str, basis: str,
               basis_type: str = "THREAD_TRANSCRIPT", limit: int = 50):
    if origin not in ("USER_EXPLICIT", "RUNTIME_AUTO"):
        raise TriggerError("unsupported origin")
    if not isinstance(thread_id,str) or not thread_id.strip():
        raise TriggerError("thread id missing")
    if origin == "RUNTIME_AUTO":
        if limit != 50 or count != 50:
            raise TriggerError("auto MT00 requires exactly rally 50")
        if not isinstance(basis,str) or not basis.strip():
            raise TriggerError("auto MT00 requires count evidence")
        if basis_type not in ("COUNTER_STATE", "THREAD_TRANSCRIPT", "USER_CONFIRMED"):
            raise TriggerError("unknown count evidence type")
    elif count is not None:
        counter.checked_integer(count)
    data={"mode":"MOUNT_TRANSFER_RUNTIME", "operation":"MOUNT_TRANSFER",
          "origin":origin,"reason": "user-requested transfer" if origin=="USER_EXPLICIT" else "KOSEI rally 50 reached"}
    if origin == "RUNTIME_AUTO":
        data["rallyTrigger"]={"kind":"KOSEI_THREAD_RALLY50", "count":50, "limit":50,
            "authority":AUTO_AUTHORITY,"threadId":thread_id,
            "basis":basis,"basisType":basis_type}
    return data


def _entry_data(zip_data: bytes, path: str) -> bytes:
    with zipfile.ZipFile(io.BytesIO(zip_data)) as z:
        if z.testzip() is not None: raise TriggerError("ZIP CRC failure")
        return z.read(path)


def verified_payload(kc_zip: Path) -> bytes:
    data=kc_zip.read_bytes()
    with zipfile.ZipFile(io.BytesIO(data)) as kc:
        manifest=json.loads(kc.read('MANIFEST.json'))
        for r in manifest['files']:
            b=kc.read(r['path'])
            if len(b)!=r['bytes'] or hashlib.sha256(b).hexdigest()!=r['sha256']:
                raise TriggerError('KC Manifest mismatch: '+r['path'])
        binding=json.loads(kc.read('RESIDENT/NUL_MT00/DISPATCH_BINDING.json'))
        if binding.get('route_status') != 'KC_RALLY50_CONDITIONAL_CANDIDATE':
            raise TriggerError('KC auto route not enabled')
        path=binding['runtime_payload'];sha=binding['runtime_sha256']
        payload=kc.read(path)
        if hashlib.sha256(payload).hexdigest()!=sha:
            raise TriggerError('derived resident SHA mismatch')
        if kc.read('RESIDENT/NUL_MT00/LANE_CONTRACT.json').find(b'KOSEI_THREAD_RALLY50')<0:
            raise TriggerError('KC lane lacks rally50 contract')
    with zipfile.ZipFile(io.BytesIO(payload)) as child:
        if child.testzip() is not None: raise TriggerError('resident CRC mismatch')
    return payload


def run_kc_gate(kc_zip:Path, invocation:dict, transfer_input:dict|None=None):
    raw=verified_payload(kc_zip)
    with tempfile.TemporaryDirectory() as tmp:
        root=Path(tmp)
        with zipfile.ZipFile(io.BytesIO(raw)) as z:
            members=[x for x in z.namelist() if not x.endswith('/')]
            for n in members:
                if n.startswith('/') or '..' in Path(n).parts or '\\' in n:
                    raise TriggerError('unsafe resident path')
            z.extractall(root)
        runtime_dir=next(p for p in root.iterdir() if p.is_dir())
        code='import { readFileSync } from "node:fs";\nimport { pathToFileURL } from "node:url";\nconst moduleFile=process.argv[2], invoke=JSON.parse(readFileSync(process.argv[3], "utf8"));\nconst mod=await import(pathToFileURL(moduleFile).href);\nlet result=mod.validateInvocation(invoke);\nprocess.stdout.write(JSON.stringify(result));\n'
        js=root/'_gate.mjs';js.write_text(code,encoding='utf-8')
        inp=root/'_invocation.json';inp.write_text(json.dumps(invocation),encoding='utf-8')
        target=runtime_dir/'backpacks/MOUNT_TRANSFER_BACKPACK/src/invocation.js'
        run=subprocess.run(['node',str(js),str(target),str(inp)],capture_output=True,text=True,timeout=20)
        if run.returncode:raise TriggerError('MT00 guard failed: '+run.stderr[:1000])
        result=json.loads(run.stdout)
        # Activation is distinct from transfer validation and final file delivery.
        output={"status":"ACTIVATED_CANDIDATE" if result['decision']=='PASS' else 'STOP',
                "guard":result,"transfer_result":"HOLD_MISSING_TRANSFER_INPUT",
                "host_auto_hook_verified":False,"auto_transfer_completed":False}
        if result['decision']!='PASS' or transfer_input is None:
            return output
        if not isinstance(transfer_input,dict):raise TriggerError('transfer_input must be JSON object')
        content=dict(transfer_input)
        content['mountTransferInvocation']=invocation
        source=root/'_transfer.json';source.write_text(json.dumps(content,ensure_ascii=False),encoding='utf-8')
        script=root/'_run_transfer.mjs'
        script.write_text('import {readFileSync} from "node:fs";\nimport {pathToFileURL} from "node:url";\nconst program=await import(pathToFileURL(process.argv[2]).href);\nconst input=JSON.parse(readFileSync(process.argv[3],"utf8"));\nconst res=program.runMountTransferBackpack(input);\nprocess.stdout.write(JSON.stringify(res));\n',encoding='utf-8')
        program=runtime_dir/'backpacks/MOUNT_TRANSFER_BACKPACK/src/program.js'
        checked=subprocess.run(['node',str(script),str(program),str(source)],capture_output=True,text=True,timeout=20)
        if checked.returncode:
            output['transfer_result']='STOP_RUNTIME_EXCEPTION'
            output['transfer_error']=checked.stderr[:500]
            return output
        checked_result=json.loads(checked.stdout)
        output['transfer_result']='MT00_RULES_PASS_ACTUAL_ZIP_UNVERIFIED' if checked_result.get('decision')=='PASS' else 'HOLD_MT00_RULES_STOP'
        output['mt00_precheck']=checked_result
        return output


def main(argv=None):
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--kc',required=True,type=Path)
    p.add_argument('--origin',choices=['USER_EXPLICIT','RUNTIME_AUTO'],required=True)
    p.add_argument('--count',type=int)
    p.add_argument('--thread-id',required=True)
    p.add_argument('--basis',default='')
    p.add_argument('--basis-type',choices=['THREAD_TRANSCRIPT','COUNTER_STATE','USER_CONFIRMED'],default='THREAD_TRANSCRIPT')
    p.add_argument('--state',type=Path,help='optional external per-thread counter; overrides count and basis')
    p.add_argument('--transfer-input',type=Path,help='complete MT00 transfer input JSON; never invent missing materials')
    args=p.parse_args(argv)
    try:
        if args.state:
            state=counter._read_state(args.state)
            if state['thread_id']!=args.thread_id:raise TriggerError('counter thread mismatch')
            count=state['count'];basis=state['basis'];bt='COUNTER_STATE'
        else:count=args.count;basis=args.basis;bt=args.basis_type
        inv=activation(args.origin,count,args.thread_id,basis,bt)
        transfer_input=json.loads(args.transfer_input.read_text(encoding='utf-8')) if args.transfer_input else None
        result=run_kc_gate(args.kc,inv,transfer_input)
        result['invocation']=inv
        print(json.dumps(result,ensure_ascii=False,indent=2))
        return 0 if result['status']=='ACTIVATED_CANDIDATE' else 2
    except (TriggerError, counter.CounterError, OSError, zipfile.BadZipFile, KeyError, ValueError) as exc:
        print(json.dumps({'status':'STOP','reason':str(exc)},ensure_ascii=False),file=sys.stderr)
        return 2
if __name__=='__main__':raise SystemExit(main())
