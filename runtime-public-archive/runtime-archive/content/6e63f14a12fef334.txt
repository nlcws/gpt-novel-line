#!/usr/bin/env python3
import subprocess, sys, pathlib, json
root=pathlib.Path(__file__).resolve().parents[1]
checker=root/'TESTS/check_atomic_coload.py'
if len(sys.argv)!=3:
    print('usage: run_activation_tests.py <runtime.zip> <patch.zip>'); raise SystemExit(2)
runtime,patch=sys.argv[1:3]
scenarios=[
 ('A01_SAME_TURN_SAME_BATCH','T1','T1','T1','B1','B1','B1',0,'PATCH_ACTIVE_ATOMIC_COLOAD'),
 ('A02_RUNTIME_PREVIOUS','T0','T1','T1','B0','B1','B1',5,'PATCH_INACTIVE_NONATOMIC_DELIVERY'),
 ('A03_PATCH_PREVIOUS','T1','T0','T1','B1','B0','B1',5,'PATCH_INACTIVE_NONATOMIC_DELIVERY'),
 ('A04_BOTH_PREVIOUS_SAME_OLD_TURN','T0','T0','T1','B0','B0','B1',5,'PATCH_INACTIVE_NONATOMIC_DELIVERY'),
 ('A05_SAME_TURN_DIFFERENT_BATCH','T1','T1','T1','B1','B2','B1',5,'PATCH_INACTIVE_NONATOMIC_DELIVERY'),
]
rows=[]
for sid,rt,pt,at,rb,pb,ab,erc,marker in scenarios:
    cp=subprocess.run([sys.executable,str(checker),runtime,patch,'--runtime-turn',rt,'--patch-turn',pt,'--activation-turn',at,'--runtime-batch',rb,'--patch-batch',pb,'--activation-batch',ab],text=True,capture_output=True)
    ok=cp.returncode==erc and marker in cp.stdout
    rows.append({'id':sid,'ok':ok,'rc':cp.returncode,'stdout':cp.stdout.strip()})
print(json.dumps({'total':len(rows),'pass':sum(r['ok'] for r in rows),'fail':sum(not r['ok'] for r in rows),'rows':rows},ensure_ascii=False,indent=2))
if not all(r['ok'] for r in rows): raise SystemExit(1)
