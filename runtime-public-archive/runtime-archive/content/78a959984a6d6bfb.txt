#!/usr/bin/env python3
import sys, zipfile, tempfile, pathlib, subprocess, json, shutil, re
root=pathlib.Path(__file__).resolve().parents[1]
checker=root/'TESTS/check_atomic_coload.py'
if len(sys.argv)!=3:
    print('usage: run_compatibility_tests.py <runtime.zip> <patch.zip>'); raise SystemExit(2)
runtime=pathlib.Path(sys.argv[1]); patch=pathlib.Path(sys.argv[2])

def run(rt):
    cp=subprocess.run([sys.executable,str(checker),str(rt),str(patch),'--runtime-turn','T1','--patch-turn','T1','--activation-turn','T1','--runtime-batch','B1','--patch-batch','B1','--activation-batch','B1'],text=True,capture_output=True)
    return cp.returncode,cp.stdout.strip()
rows=[]
rc,out=run(runtime); rows.append({'id':'C01_CURRENT_DS90','ok':rc==0 and 'PATCH_ACTIVE_ATOMIC_COLOAD' in out,'rc':rc,'stdout':out})
with tempfile.TemporaryDirectory() as td:
    td=pathlib.Path(td)
    # Synthetic future version: rewrite version strings only; compatibility must remain PASS.
    future=td/'DS90_future.zip'
    with zipfile.ZipFile(runtime) as zin, zipfile.ZipFile(future,'w',zipfile.ZIP_DEFLATED) as zout:
        for info in zin.infolist():
            data=zin.read(info.filename)
            if info.filename.lower().endswith(('.md','.js','.mjs','.json','.txt')):
                try:
                    txt=data.decode('utf-8').replace('v0405','v9999').replace('0405','9999')
                    data=txt.encode('utf-8')
                except Exception: pass
            zout.writestr(info.filename.replace('v0405','v9999'),data)
    rc,out=run(future); rows.append({'id':'C02_VERSION_CHANGED_COMPATIBLE','ok':rc==0 and 'PATCH_ACTIVE_ATOMIC_COLOAD' in out,'rc':rc,'stdout':out})
    # Incompatible DS90-shaped zip: DS90 + TURN_GATE but no PW90/TS90 boundaries.
    bad=td/'DS90_incompatible.zip'
    with zipfile.ZipFile(bad,'w',zipfile.ZIP_DEFLATED) as z:
        z.writestr('README.md','# DS90 experimental\nTURN_GATE exists\n')
    rc,out=run(bad); rows.append({'id':'C03_DS90_BOUNDARY_MISSING','ok':rc==4 and 'STOP_PATCH_BASE_INCOMPATIBLE' in out,'rc':rc,'stdout':out})
    # Non-DS90 fake with keywords should fail family identity.
    other=td/'OTHER.zip'
    with zipfile.ZipFile(other,'w',zipfile.ZIP_DEFLATED) as z:
        z.writestr('README.md','# OTHER runtime\nTURN_GATE\nWRITING -> PW90\nREVISION -> TS90\n')
    rc,out=run(other); rows.append({'id':'C04_OTHER_RUNTIME','ok':rc==4 and 'STOP_PATCH_BASE_INCOMPATIBLE' in out,'rc':rc,'stdout':out})
print(json.dumps({'total':len(rows),'pass':sum(r['ok'] for r in rows),'fail':sum(not r['ok'] for r in rows),'rows':rows},ensure_ascii=False,indent=2))
if not all(r['ok'] for r in rows): raise SystemExit(1)
