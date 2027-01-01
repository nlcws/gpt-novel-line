#!/usr/bin/env python3
import argparse, pathlib, zipfile, json, sys, re
EXPECTED_PATCH_ID = "DS90_PUBLIC_WRITING_PATCH_v004"
EXPECTED_PATCH_KEY = "DS90.PUBLIC_WRITING.CORE"

def read_text_members(path):
    texts=[]
    with zipfile.ZipFile(path) as z:
        for n in z.namelist():
            if n.endswith('/') or not n.lower().endswith(('.md','.js','.mjs','.json','.txt')): continue
            try:
                data=z.read(n).decode('utf-8')
            except Exception:
                continue
            texts.append((n,data))
    return texts

def runtime_compatibility(path):
    try: texts=read_text_members(path)
    except Exception as e: return False, 'UNREADABLE_RUNTIME', {'error':str(e)}
    joined='\n'.join(t for _,t in texts)
    # Family identity: runtime itself must declare DS90; filename alone is never enough.
    family = bool(re.search(r'(?im)(?:^|[^A-Z0-9_])DS90(?:[^A-Z0-9_]|$)', joined))
    turn_gate = 'TURN_GATE' in joined or 'evaluateUserTurn' in joined
    # Require specialist boundaries semantically. Accept common current/future textual forms.
    pw90 = bool(re.search(r'(?is)(?:WRITING|fiction|小説|本文).{0,180}PW90|PW90.{0,180}(?:WRITING|fiction|小説|本文)', joined))
    ts90 = bool(re.search(r'(?is)(?:REVISION|revision|修正|改稿).{0,180}TS90|TS90.{0,180}(?:REVISION|revision|修正|改稿)', joined))
    details={'DS90_ROLE_IDENTITY':family,'TURN_GATE_BOUNDARY':turn_gate,'FICTION_WRITING_TO_PW90':pw90,'FICTION_REVISION_TO_TS90':ts90}
    return all(details.values()), ('COMPATIBLE' if all(details.values()) else 'INCOMPATIBLE'), details

def patch_identity(path):
    try:
      with zipfile.ZipFile(path) as z:
        candidates=[n for n in z.namelist() if n.endswith('/PATCH/DS90_PUBLIC_WRITING_PATCH_v004.json')]
        if len(candidates)!=1: return None,None
        data=json.loads(z.read(candidates[0]))
        return data.get('schema_version'), data.get('patch_key_id')
    except Exception:
      return None,None

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('runtime'); ap.add_argument('patch')
    ap.add_argument('--runtime-turn', required=True); ap.add_argument('--patch-turn', required=True); ap.add_argument('--activation-turn', required=True)
    ap.add_argument('--runtime-batch', required=True); ap.add_argument('--patch-batch', required=True); ap.add_argument('--activation-batch', required=True)
    a=ap.parse_args()
    if not (a.runtime_turn==a.patch_turn==a.activation_turn and a.runtime_batch==a.patch_batch==a.activation_batch):
        print('PATCH_INACTIVE_NONATOMIC_DELIVERY'); return 5
    rp=pathlib.Path(a.runtime); pp=pathlib.Path(a.patch)
    if not rp.is_file() or not pp.is_file(): print('PATCH_INACTIVE_ATOMIC_PAIR_REQUIRED'); return 3
    pid,pkey=patch_identity(pp)
    if pid!=EXPECTED_PATCH_ID or pkey!=EXPECTED_PATCH_KEY:
        print('STOP_PATCH_IDENTITY_MISMATCH', pid, pkey); return 6
    ok,state,details=runtime_compatibility(rp)
    if not ok:
        print('STOP_PATCH_BASE_INCOMPATIBLE', json.dumps(details,ensure_ascii=False)); return 4
    print('PATCH_ACTIVE_ATOMIC_COLOAD', 'DS90_FAMILY_COMPATIBLE', pid, pkey); return 0

if __name__=='__main__': raise SystemExit(main())
