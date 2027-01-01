#!/usr/bin/env python3
"""構成工房 Runtime / non-destructive project/runtime structural preflight.

Standard library only. This tool never writes into the supplied mount directory.
It is a technical preflight and does not itself grant authority or assert canon.
"""
from __future__ import annotations
import argparse
import fnmatch
import hashlib
import json
import re
import stat
import shutil
import sys
import zipfile
from dataclasses import dataclass, asdict
from pathlib import Path
from datetime import datetime, timezone

SHELF_V = re.compile(r'^(?P<id>.+)_v(?P<version>\d{3,})(?P<suffix>[^/]*)\.zip$', re.I)
VERSIONED_REF = re.compile(r'(?<![A-Za-z0-9_\-])0\d{2}_[A-Z0-9]+(?:_[A-Z0-9]+)*_v\d{3,}(?:\.zip)?(?![A-Za-z0-9_])', re.I)
SAFE_TEXT_EXT = {'.md', '.txt', '.json', '.yaml', '.yml'}

@dataclass
class Issue:
    severity: str
    code: str
    detail: str
    target: str = ''


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda: f.read(1024*1024), b''):
            h.update(chunk)
    return h.hexdigest()


def sha256_bytes(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def shelf_info(path: Path) -> dict:
    m = SHELF_V.match(path.name)
    if m:
        return {'id':m.group('id'), 'version':int(m.group('version')), 'versioned':True}
    return {'id':path.stem, 'version':None, 'versioned':False}


def zip_check(path: Path, deep: bool=False) -> list[Issue]:
    result=[]
    try:
        with zipfile.ZipFile(path) as z:
            names = z.namelist()
            if not names:
                result.append(Issue('STOP','ZIP_EMPTY','ZIP has no members',path.name))
            if len(names) != len(set(names)):
                result.append(Issue('STOP','ZIP_DUPLICATE_MEMBER','Duplicate ZIP member names',path.name))
            if sum(item.file_size for item in z.infolist()) > 2_000_000_000:
                result.append(Issue('STOP','ZIP_TOTAL_UNCOMPRESSED_TOO_LARGE','Total uncompressed size exceeded',path.name))
            for item in z.infolist():
                n=item.filename
                p=Path(n)
                if n.startswith('/') or '..' in p.parts or '\\' in n or re.match(r'^[A-Za-z]:', n):
                    result.append(Issue('STOP','ZIP_UNSAFE_MEMBER',n,path.name))
                mode=(item.external_attr >> 16)
                if stat.S_ISLNK(mode):
                    result.append(Issue('STOP','ZIP_SYMLINK_MEMBER',n,path.name))
                if item.file_size > 500_000_000 or (item.compress_size and item.file_size / item.compress_size > 10000):
                    result.append(Issue('STOP','ZIP_SUSPICIOUS_SIZE',n,path.name))
            if deep and not any(i.code in ('ZIP_SUSPICIOUS_SIZE','ZIP_TOTAL_UNCOMPRESSED_TOO_LARGE') for i in result):
                bad=z.testzip()
                if bad is not None:
                    result.append(Issue('STOP','ZIP_CRC_FAIL',bad,path.name))
    except (zipfile.BadZipFile, OSError, RuntimeError) as e:
        result.append(Issue('STOP','ZIP_UNREADABLE',str(e),path.name))
    return result


def discovered_files(folder: Path, pattern: str) -> list[Path]:
    # Shell-style patterns are *logical shelf matching*, not "pick latest".
    return sorted(x for x in folder.iterdir() if x.is_file() and fnmatch.fnmatchcase(x.name,pattern))


def read_profile(path: Path) -> dict:
    d=json.loads(path.read_text(encoding='utf-8'))
    if not isinstance(d.get('required_archives'),list) or not d['required_archives']:
        raise ValueError('profile requires nonempty required_archives array')
    if not isinstance(d.get('reference_docs'),list):
        raise ValueError('profile requires reference_docs list')
    return d


def scan(folder: Path, profile: dict, deep: bool=False) -> dict:
    issues=[]; archives=[]
    if not folder.is_dir():
        return {'status':'STOP','issues':[asdict(Issue('STOP','ROOT_MISSING','Mount folder does not exist',str(folder)))], 'archives':[]}
    for pattern in profile['required_archives']:
        matches=discovered_files(folder, pattern)
        if len(matches)!=1:
            issues.append(Issue('STOP','SHELF_NOT_UNIQUE',f'{pattern}: {len(matches)} matches',pattern))
            continue
        p=matches[0]
        issues.extend(zip_check(p,deep))
        required=profile.get('required_members',{}).get(pattern,[])
        if required:
            try:
                with zipfile.ZipFile(p) as z:
                    members=z.namelist()
                    for expected in required:
                        if not any(fnmatch.fnmatchcase(member,expected) for member in members):
                            issues.append(Issue('STOP','REQUIRED_MEMBER_MISSING',f'{expected} missing from {p.name}',p.name))
            except (zipfile.BadZipFile,OSError):
                pass  # ZIP_UNREADABLE already reported by zip_check
        row={'pattern':pattern,'file':p.name,'bytes':p.stat().st_size,'sha256':sha256_file(p),**shelf_info(p)}
        archives.append(row)
    base=Path(profile.get('_base', '.'))
    refs=[]
    for rel in profile['reference_docs']:
        p=base/rel
        if not p.is_file():
            issues.append(Issue('STOP','REFERENCE_MISSING',f'Required policy not available: {rel}',rel))
            continue
        refs.append({'path':rel,'sha256':sha256_file(p),'bytes':p.stat().st_size})
    ids=[a['id'] for a in archives]
    if len(ids)!=len(set(ids)):
        issues.append(Issue('STOP','SHELF_ID_DUPLICATE','Multiple resolved archives with one logical ID'))
    return {'status':'STOP' if any(i.severity=='STOP' for i in issues) else 'PASS',
            'scope':'STRUCTURAL_PREFLIGHT_ONLY','archives':archives,'references':refs,
            'issues':[asdict(i) for i in issues], 'not_verified':['semantic SOURCE adequacy','full runtime execution','user permission','canon adoption','other chat reproduction']}


def audit_routing(folder: Path, report: dict, profile: dict) -> dict:
    issues=[Issue(**x) for x in report.get('issues',[])]
    findings=[]
    scan_prefixes=tuple(profile.get('route_prefixes',['00_READ_FIRST/','00_START/','90_INDEX/']))
    for archive in report.get('archives',[]):
        p=folder/archive['file']
        try:
            with zipfile.ZipFile(p) as z:
                for member in z.namelist():
                    if member.endswith('/') or Path(member).suffix.lower() not in SAFE_TEXT_EXT:
                        continue
                    parts=member.split('/')
                    logical='/'.join(parts[1:]) if parts and parts[0].startswith(archive['id']) else member
                    if not logical.startswith(scan_prefixes):
                        continue
                    info=z.getinfo(member)
                    if info.file_size>500_000:continue
                    txt=z.read(member).decode('utf8',errors='replace')
                    for hit in set(VERSIONED_REF.findall(txt)):
                        info_hit=SHELF_V.match(hit+'.zip' if not hit.endswith('.zip') else hit)
                        if not info_hit: continue
                        if info_hit.group('id')==archive['id']:continue
                        findings.append({'archive':p.name,'file':member,'pinned_reference':hit})
        except (zipfile.BadZipFile,OSError):pass
    for f in findings:
        issues.append(Issue('WARN','VERSION_PIN_REVIEW','Possible cross-shelf surface version pin; confirm actual routing intent', f['file']))
    return {'status':'STOP' if any(i.severity=='STOP' for i in issues) else ('WARN' if findings else 'PASS'),
            'findings':findings,'issues':[asdict(i) for i in issues],
            'scope':'ROUTING_DOCS_SCAN_ONLY', 'notes':['WARN is not proof of an active reference. Human/source review required.']}


def parse_change_set(path: Path) -> dict:
    d=json.loads(path.read_text(encoding='utf-8'))
    if d.get('mode') not in ('DIFF_UPDATE','MOUNT_TRANSFER'):
        raise ValueError('mode must be DIFF_UPDATE or MOUNT_TRANSFER')
    if not isinstance(d.get('changes'), list) or not d['changes']:
        raise ValueError('changes cannot be empty')
    return d


def stable_json_bytes(obj: dict) -> bytes:
    return json.dumps(obj, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode('utf-8')


def _read_plan_profile(profile_path: Path) -> dict:
    profile = read_profile(profile_path)
    profile['_base'] = str(profile_path.resolve().parent)
    profile['_profile_path'] = str(profile_path.resolve())
    return profile


def assess_change_set(mounted: Path, changes_path: Path, profile: dict, deep: bool=False) -> dict:
    req=parse_change_set(changes_path)
    baseline=scan(mounted,profile,deep)
    issues=[Issue(**i) for i in baseline['issues']]; changes=[]
    known={a['file']:a for a in baseline['archives']}
    seen=set()
    if req['mode']=='MOUNT_TRANSFER' and req.get('user_authorization')!='EXPLICIT_MOUNT_TRANSFER':
        issues.append(Issue('STOP','TRANSFER_AUTHORIZATION_MISSING','Explicit user transfer instruction not evidenced'))
    for entry in req['changes']:
        old_name=entry.get('current_archive'); new_path=Path(entry.get('candidate_archive',''))
        if not old_name or not new_path.is_file() or old_name not in known:
            issues.append(Issue('STOP','CHANGE_INPUT_MISSING', 'Existing archive or candidate archive not accessible',str(entry)))
            continue
        if old_name in seen:
            issues.append(Issue('STOP','CHANGE_DUPLICATE','One archive updated more than once',old_name));continue
        seen.add(old_name)
        old=mounted/old_name
        old_i=shelf_info(old); new_i=shelf_info(new_path)
        if old_i['id']!=new_i['id']:
            issues.append(Issue('STOP','SHELF_ID_CHANGED',f'{old_i["id"]} -> {new_i["id"]}',old_name))
        if old_i['versioned']:
            if not new_i['versioned'] or new_i['version']<=old_i['version']:
                issues.append(Issue('STOP','RELEASE_VERSION_NOT_ADVANCED',f'{old_name} -> {new_path.name}',old_name))
        old_sha=sha256_file(old); new_sha=sha256_file(new_path)
        if old_sha==new_sha:
            issues.append(Issue('WARN','NO_EFFECT','Candidate is byte-identical to current',old_name))
        issues.extend(zip_check(new_path,deep))
        # No machine can infer genuine authorization from user intent by mere file metadata.
        if old_i['id'] in profile.get('protected_root_ids',[]):
            if not entry.get('explicit_user_approval_evidence'):
                issues.append(Issue('STOP','PROTECTED_ROOT_APPROVAL_MISSING','Root update requires explicit user approved scope',old_name))
        if old_i['id'].startswith('PKDB') and not entry.get('commit_evidence'):
            issues.append(Issue('STOP','PKDB_COMMIT_EVIDENCE_MISSING','PKDB writes require their own CORE/authority evidence',old_name))
        changes.append({'id':old_i['id'],'current':old_name,'candidate':str(new_path.resolve()),
                        'old_sha256':old_sha,'candidate_sha256':new_sha,
                        'new_version':new_i['version'], 'reason':entry.get('reason','UNSPECIFIED')})
    report={'status':'STOP' if any(i.severity=='STOP' for i in issues) else 'READY_FOR_USER_REVIEW',
            'source_mount':str(mounted.resolve()), 'mode':req['mode'],'changes':changes,'untouched_archives':[x for x in known if x not in seen],
            'issues':[asdict(i) for i in issues],
            'not_verified':['Actual approval was not independently authenticated', 'semantic correctness', 'active mount replacement', 'cross-environment runtime boot']}
    profile_hint=profile.get('_profile_path')
    if profile_hint:
        profile_path=Path(profile_hint).resolve()
        if profile_path.is_file() and profile == _read_plan_profile(profile_path):
            report['plan_binding']={
                'schema':'KOSEI_PLAN_BINDING_v001',
                'scope':'RECHECKABLE_LOCAL_INPUTS_NOT_USER_AUTHENTICATION',
                'profile_path':str(profile_path),
                'profile_sha256':sha256_file(profile_path),
                'change_set_path':str(changes_path.resolve()),
                'change_set_sha256':sha256_file(changes_path),
                'baseline_scan_sha256':sha256_bytes(stable_json_bytes(baseline)),
                'assessment_sha256':sha256_bytes(stable_json_bytes(report)),
            }
        else:
            report['status']='STOP'
            report['issues'].append(asdict(Issue('STOP','PLAN_PROFILE_CONTEXT_MISMATCH',
                                  'The loaded profile differs from its current on-disk source')))
    return report


def validate_plan_for_stage(assessment: dict) -> tuple[bool, str]:
    if not isinstance(assessment,dict) or assessment.get('status')!='READY_FOR_USER_REVIEW':
        return False,'Assessment has blocking issues; stage denied'
    b=assessment.get('plan_binding')
    if not isinstance(b,dict) or b.get('schema')!='KOSEI_PLAN_BINDING_v001':
        return False,'PLAN_BINDING_REQUIRED: old or hand-authored READY cannot be staged'
    if set(b)!={'schema','scope','profile_path','profile_sha256','change_set_path',
                'change_set_sha256','baseline_scan_sha256','assessment_sha256'}:
        return False,'PLAN_BINDING_SCHEMA_INVALID'
    if b['scope']!='RECHECKABLE_LOCAL_INPUTS_NOT_USER_AUTHENTICATION':
        return False,'PLAN_BINDING_SCOPE_INVALID'
    if not all(isinstance(b[k],str) for k in b):
        return False,'PLAN_BINDING_FIELD_INVALID'
    core={k:v for k,v in assessment.items() if k!='plan_binding'}
    if sha256_bytes(stable_json_bytes(core))!=b['assessment_sha256']:
        return False,'PLAN_ASSESSMENT_HASH_MISMATCH'
    root=Path(assessment.get('source_mount','')).resolve()
    pf=Path(b['profile_path']).resolve()
    ch=Path(b['change_set_path']).resolve()
    if (not root.is_dir() or not pf.is_file() or not ch.is_file()
            or pf.is_symlink() or ch.is_symlink()):
        return False,'PLAN_INPUT_MISSING_OR_UNSAFE'
    if sha256_file(pf)!=b['profile_sha256'] or sha256_file(ch)!=b['change_set_sha256']:
        return False,'PLAN_INPUT_CHANGED'
    try:
        profile=_read_plan_profile(pf)
        baseline=scan(root,profile,True)
        if sha256_bytes(stable_json_bytes(baseline))!=b['baseline_scan_sha256']:
            return False,'PLAN_MOUNT_OR_REFERENCES_CHANGED'
        fresh=assess_change_set(root,ch,profile,True)
    except (OSError,ValueError,KeyError,TypeError,json.JSONDecodeError,zipfile.BadZipFile) as exc:
        return False,'PLAN_RECHECK_FAILED: '+str(exc)
    if fresh.get('status')!='READY_FOR_USER_REVIEW':
        return False,'PLAN_RECHECK_BLOCKED: '+','.join(
            str(i.get('code')) for i in fresh.get('issues',[]) if i.get('severity')=='STOP')
    if stable_json_bytes(fresh)!=stable_json_bytes(assessment):
        return False,'PLAN_RECHECK_MISMATCH: assessment is stale, forged or does not match current rules'
    return True,'PLAN_RECHECK_PASS'


def stage_candidate(assessment: dict, destination: Path) -> dict:
    passed,reason=validate_plan_for_stage(assessment)
    if not passed:
        return {'status':'STOP','reason':reason}
    if assessment['status']!='READY_FOR_USER_REVIEW':
        return {'status':'STOP','reason':'Assessment has blocking issues; stage denied'}
    root=Path(assessment.get('source_mount','')).resolve()
    out=destination.resolve()
    if out==root or root in out.parents:
        return {'status':'STOP','reason':'Stage directory must not be inside an active source mount'}
    if destination.is_symlink():
        return {'status':'STOP','reason':'Stage destination is a symlink'}
    if destination.exists() and (not destination.is_dir() or any(destination.iterdir())):
        return {'status':'STOP','reason':'Destination is nonempty or not a directory; refusing overwrite'}
    for c in assessment['changes']:
        src=Path(c['candidate'])
        current=root / c['current']
        if not src.is_file() or src.is_symlink() or src.resolve()==current.resolve() or root in src.resolve().parents:
            return {'status':'STOP','reason':'Candidate is missing, a symlink, or same as mounted source'}
        if not current.is_file() or sha256_file(current)!=c.get('old_sha256'):
            return {'status':'STOP','reason':'Mounted source changed after assessment'}
        if sha256_file(src)!=c.get('candidate_sha256') or zip_check(src, True):
            return {'status':'STOP','reason':'Candidate changed or fails ZIP safety/CRC checks'}
    if len({Path(c['candidate']).name for c in assessment['changes']})!=len(assessment['changes']):
        return {'status':'STOP','reason':'Stage candidates have duplicate output names'}
    destination.mkdir(parents=True,exist_ok=True)
    hashes=[]
    for c in assessment['changes']:
        src=Path(c['candidate']); dst=destination/src.name
        if dst.exists():return {'status':'STOP','reason':'Stage file already exists'}
        shutil.copy2(src,dst)
        if sha256_file(dst)!=c['candidate_sha256']:
            return {'status':'STOP','reason':'SHA changed on stage copy'}
        hashes.append({'name':dst.name,'sha256':c['candidate_sha256']})
    (destination/'CANDIDATE_CHANGE_REPORT.json').write_text(json.dumps(assessment,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    return {'status':'STAGED_CANDIDATE_ONLY','staged':hashes,'source_mount_modified':False,
            'plan_recheck':'PASS_LOCAL_MECHANICAL_ONLY',
            'note':'Plan inputs re-evaluated; no authentication of user approval, adoption or Project commit'}


def output_json(o: dict, p: str|None=None):
    s=json.dumps(o,ensure_ascii=False,indent=2)+'\n'
    if p:
        pp=Path(p); pp.parent.mkdir(parents=True, exist_ok=True); pp.write_text(s,encoding='utf8')
    print(s)


def main(argv=None):
    ap=argparse.ArgumentParser(prog='構成工房 Runtime', description='Non-destructive Runtime / Project structural maintenance preflight')
    sub=ap.add_subparsers(dest='cmd',required=True)
    for cmd in ('inspect','audit'):
        sp=sub.add_parser(cmd); sp.add_argument('--mount-dir',type=Path,required=True);sp.add_argument('--profile',type=Path,required=True);sp.add_argument('--deep-crc',action='store_true');sp.add_argument('--output')
    sp=sub.add_parser('plan');sp.add_argument('--mount-dir',type=Path,required=True);sp.add_argument('--profile',type=Path,required=True);sp.add_argument('--change-set',type=Path,required=True);sp.add_argument('--deep-crc',action='store_true');sp.add_argument('--output')
    sp=sub.add_parser('stage');sp.add_argument('--assessment',type=Path,required=True);sp.add_argument('--dest',type=Path,required=True);sp.add_argument('--output')
    sp=sub.add_parser('forge');sp.add_argument('--spec',type=Path,required=True);sp.add_argument('--dest',type=Path,required=True);sp.add_argument('--output')
    sp=sub.add_parser('verify');sp.add_argument('--target',type=Path,required=True);sp.add_argument('--output')
    sp=sub.add_parser('robustness');sp.add_argument('--target',type=Path,required=True);sp.add_argument('--audit-runtime',type=Path,required=True);sp.add_argument('--output')
    sp=sub.add_parser('audit-candidate');sp.add_argument('--target',type=Path,required=True);sp.add_argument('--audit-runtime',type=Path);sp.add_argument('--output')
    sp=sub.add_parser('manufacture');sp.add_argument('--spec',type=Path,required=True);sp.add_argument('--dest',type=Path,required=True);sp.add_argument('--audit-runtime',type=Path);sp.add_argument('--output')
    args=ap.parse_args(argv)
    if args.cmd=='stage':
        obj=stage_candidate(json.loads(args.assessment.read_text(encoding='utf8')),args.dest)
    elif args.cmd=='forge':
        from forge import forge_build
        obj=forge_build(args.spec,args.dest)
    elif args.cmd=='verify':
        from forge import forge_verify
        obj=forge_verify(args.target)
    elif args.cmd=='robustness':
        from robustness import independent_audit
        obj=independent_audit(args.target,args.audit_runtime)
    elif args.cmd=='audit-candidate':
        from audit_gate import audit_candidate, DEFAULT_POLICY
        obj=audit_candidate(args.target,args.audit_runtime or DEFAULT_POLICY)
    elif args.cmd=='manufacture':
        from audit_gate import manufacture_candidate, DEFAULT_POLICY
        obj=manufacture_candidate(args.spec,args.dest,args.audit_runtime or DEFAULT_POLICY)
    else:
        profile=read_profile(args.profile)
        profile['_base']=str(args.profile.resolve().parent)
        profile['_profile_path']=str(args.profile.resolve())
        if args.cmd=='plan':obj=assess_change_set(args.mount_dir,args.change_set,profile,args.deep_crc)
        else:
            obj=scan(args.mount_dir,profile,args.deep_crc)
            if args.cmd=='audit':obj=audit_routing(args.mount_dir,obj,profile)
    output_json(obj,args.output)
    # Fail closed for subprocess/CI callers: a candidate was created, but an
    # audit HOLD or UNVERIFIED is not a release/acceptance PASS.
    if args.cmd in ('audit-candidate','manufacture') and obj.get('release_gate',obj.get('audit_release_gate'))=='BLOCKED':
        return 2
    if obj.get('status') in ('STOP','FAIL','HOLD','UNVERIFIED'):return 2
    return 0

if __name__=='__main__':
    try: sys.exit(main())
    except (ValueError, OSError, json.JSONDecodeError) as e:
        output_json({'status':'STOP','reason':str(e)})
        sys.exit(2)
