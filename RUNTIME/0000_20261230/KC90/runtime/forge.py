#!/usr/bin/env python3
"""Declarative, deterministic and non-destructive Runtime/Project candidate factory.

Never executes supplied project code or mutates a mount. Generated runtime is a
capability shell, not an implementation of application-specific requirements.
"""
from __future__ import annotations
import hashlib
import json
import re
import stat
import zipfile
from pathlib import Path

ID_RE=re.compile(r'^[A-Z][A-Z0-9_]{2,63}$')
OP_RE=re.compile(r'^[a-z][a-z0-9_]{1,48}$')
SHELF_RE=re.compile(r'^[0-9]{3}_[A-Z][A-Z0-9_]*$')


def _json(o):
    return json.dumps(o,ensure_ascii=False,indent=2,sort_keys=True)+'\n'


def _sha(b):
    return hashlib.sha256(b).hexdigest()


def _safe_name(v, regex, name):
    if not isinstance(v,str) or not regex.fullmatch(v):
        raise ValueError(f'{name}: invalid identifier')
    return v


def load_spec(p:Path)->dict:
    d=json.loads(p.read_text(encoding='utf8'))
    if not isinstance(d,dict) or d.get('schema_version')!='KOSEI_FORGE_SPEC_v001':
        raise ValueError('Unsupported forge specification schema')
    if d.get('kind') not in ('runtime','project'):
        raise ValueError('kind must be runtime or project')
    _safe_name(d.get('artifact_id'),ID_RE,'artifact_id')
    if type(d.get('version')) is not int or not 1 <= d['version'] <= 999999:
        raise ValueError('version must be a positive integer')
    if not isinstance(d.get('purpose'),str) or not d['purpose'].strip():
        raise ValueError('purpose is required; no invented purpose')
    if len(d['purpose'])>3000: raise ValueError('purpose is too long')
    if d['kind']=='runtime':
        ops=d.get('operations')
        if not isinstance(ops,list) or not ops or len(ops)!=len(set(map(str,ops))):
            raise ValueError('runtime requires unique operations')
        for op in ops: _safe_name(op,OP_RE,'operation')
        requirements=d.get('requirements')
        if not isinstance(requirements,list) or not requirements or any(not isinstance(x,str) or not x.strip() for x in requirements):
            raise ValueError('runtime requires explicit requirements')
    else:
        shelves=d.get('shelves')
        if not isinstance(shelves,list) or not shelves:
            raise ValueError('project requires explicit shelves')
        ids=[]; patterns=[]
        for row in shelves:
            if not isinstance(row,dict):raise ValueError('shelf must be an object')
            _safe_name(row.get('logical_id'),SHELF_RE,'shelf logical_id')
            if not isinstance(row.get('owner'),str) or not row['owner'].strip():
                raise ValueError('shelf owner must be explicitly supplied')
            pattern=row.get('archive_pattern')
            if not isinstance(pattern,str) or not pattern.startswith(row['logical_id']) or not pattern.endswith('.zip') or any(c in pattern for c in '/\\'):
                raise ValueError('bad shelf pattern')
            ids.append(row['logical_id']);patterns.append(pattern)
        if len(set(ids))!=len(ids) or len(set(patterns))!=len(patterns):raise ValueError('duplicate shelf ids/patterns')
        root=d.get('control_root_id')
        if root is not None and root not in ids:raise ValueError('control root must be in shelves')
    return d


def _manifest(files,root,d):
    return {'schema_version':'KOSEI_FORGE_MANIFEST_v001','identity':root,'status':'UNADOPTED_CANDIDATE',
            'kind':d['kind'],'purpose':d['purpose'],'files':[{'path':k,'sha256':_sha(v),'bytes':len(v)} for k,v in sorted(files.items())]}


def _runtime_files(d, root):
    ops=d['operations']
    info={'identity':root,'status':'CANDIDATE_NOT_ADOPTED','purpose':d['purpose'],
          'operations':{op:'NOT_IMPLEMENTED' for op in ops},'requirements':d['requirements']}
    entry=("#!/usr/bin/env python3\n" 
           '"""Generated skeleton. Business operations are NOT implemented."""\n'
           'import argparse\nimport json\n'
           'from pathlib import Path\n'
           'def main():\n'
           '    p=argparse.ArgumentParser()\n'
           '    p.add_argument("operation", nargs="?", default="inspect")\n'
           '    args=p.parse_args()\n'
           '    data=json.loads((Path(__file__).resolve().parents[1]/"CONFIG.json").read_text(encoding="utf8"))\n'
           '    if args.operation=="inspect":\n'
           '        print(json.dumps(data,ensure_ascii=False,indent=2))\n'
           '        return 0\n'
           '    print(json.dumps({"status":"HOLD_IMPLEMENTATION_REQUIRED","operation":args.operation},ensure_ascii=False))\n'
           '    return 2\n'
           'if __name__=="__main__": raise SystemExit(main())\n')
    test=('import json\nimport subprocess\nimport sys\nimport unittest\nfrom pathlib import Path\n'
          'ROOT=Path(__file__).resolve().parents[1]\n'
          'class SkeletonTest(unittest.TestCase):\n'
          ' def test_inspect(self):\n'
          '  r=subprocess.run([sys.executable,str(ROOT/"runtime"/"entry.py"),"inspect"],capture_output=True,text=True)\n'
          '  self.assertEqual(r.returncode,0)\n'
          '  self.assertEqual(json.loads(r.stdout)["status"],"CANDIDATE_NOT_ADOPTED")\n'
          ' def test_business_operation_requires_implementation(self):\n'
          '  r=subprocess.run([sys.executable,str(ROOT/"runtime"/"entry.py"),"run"],capture_output=True,text=True)\n'
          '  self.assertEqual(r.returncode,2)\n'
          'if __name__=="__main__": unittest.main()\n')
    payload={
      'README.md':f'# {root}\n\nSTATUS: UNADOPTED_CANDIDATE\n\n{d["purpose"]}\n\nThis is an executable inspection scaffold only. Domain operations are NOT_IMPLEMENTED.\n',
      'START_HERE.md':f'# {root} boot\n\nRead `CONFIG.json`, `policy/CONTRACT.md` and runtime/entry.py.\nDo not claim domain capability or adoption from this scaffold.\n',
      'CONFIG.json':_json(info),
      'policy/CONTRACT.md':'# Runtime contract\n\nAll listed requirements are targets, not verified implementations.\nNever mutate external roots or Project mounts without authorization.\n',
      'runtime/entry.py':entry,
      'tests/test_entry.py':test,
    }
    return payload


def _project_files(d,root):
    roles={x['logical_id']:{'pattern':x['archive_pattern'],'owner':x['owner']} for x in d['shelves']}
    profile={'profile_id':root,'status':'UNADOPTED_CANDIDATE','required_archives':[x['archive_pattern'] for x in d['shelves']],
             'reference_docs':[], 'protected_root_ids': [d['control_root_id']] if d.get('control_root_id') else [],'required_members':{}}
    config={'identity':root,'purpose':d['purpose'],'status':'PROJECT_STRUCTURE_CANDIDATE','logical_shelves':roles,
            'control_root_id':d.get('control_root_id'),'semantic_project_data':'NOT_PROVIDED'}
    return {
      'README.md':f'# {root}\n\nSTATUS: UNADOPTED_CANDIDATE\n\n{d["purpose"]}\n\nThis defines structure only and does not create any live shelf or Project canon.\n',
      'START_HERE.md':'# Project structure candidate\n\nRead PROJECT_STRUCTURE.json and policy/OWNERSHIP.md.\nConfirm the actual Root policy before constructing/attaching any shelves.\nDo not infer semantic canon or pretend the Project boots.\n',
      'PROJECT_STRUCTURE.json':_json(config),
      'config/project_profile.json':_json(profile),
      'policy/OWNERSHIP.md':'# Responsibility and permission\n\nEach listed owner retains its authority. This artifact does not grant update or COMMIT permission.\nMount transfer and adoption require separate explicit user approval.\n',
    }


def _zip_bytes(root, files):
    from io import BytesIO
    stream=BytesIO()
    with zipfile.ZipFile(stream,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for k,v in sorted(files.items()):
            zi=zipfile.ZipInfo(root+'/'+k,date_time=(2020,1,1,0,0,0))
            zi.compress_type=zipfile.ZIP_DEFLATED
            zi.external_attr=0o100644<<16
            z.writestr(zi,v)
    return stream.getvalue()


def forge_build(spec:Path,dest:Path)->dict:
    try:
        d=load_spec(spec)
        root=f'{d["artifact_id"]}_v{d["version"]:03d}'
        files={k:v.encode('utf8') for k,v in (_runtime_files(d,root) if d['kind']=='runtime' else _project_files(d,root)).items()}
        files['MANIFEST.json']=_json(_manifest(files,root,d)).encode('utf8')
        output=_zip_bytes(root,files)
        if dest.is_symlink() or dest.exists():
            return {'status':'STOP','reason':'Destination already exists or is a symlink; choose a new output directory'}
        # Creation is exclusive. No user files are overwritten.
        dest.mkdir(parents=True,exist_ok=False)
        target=dest/(root+'.zip')
        with target.open('xb') as f: f.write(output)
        report=forge_verify(target)
        return {'status':'BUILT_CANDIDATE_ONLY' if report['status']=='STRUCTURAL_PASS' else 'STOP',
                'artifact':str(target.resolve()),'sha256':_sha(output), 'verification':report,
                'not_verified':['domain behavior','semantic correctness','actual Project boot','user adoption','external audit']}
    except (ValueError,KeyError,TypeError,OSError,zipfile.BadZipFile) as e:
        return {'status':'STOP','reason':str(e)}


def forge_verify(target:Path)->dict:
    issues=[]
    try:
        with zipfile.ZipFile(target) as z:
            names=z.namelist()
            if len(names)!=len(set(names)):issues.append('DUPLICATE_ZIP_NAMES')
            if not names:issues.append('EMPTY_ARCHIVE')
            if sum(i.file_size for i in z.infolist())>500_000_000 or any(i.file_size>50_000_000 for i in z.infolist()):
                issues.append('ZIP_SIZE_LIMIT')
            if any(i.compress_size and i.file_size/i.compress_size>10000 for i in z.infolist()):
                issues.append('ZIP_SUSPICIOUS_COMPRESSION')
            if not issues and z.testzip() is not None:issues.append('CRC_FAIL')
            if any(name.startswith('/') or '\\' in name or '..' in Path(name).parts or re.match(r'^[A-Za-z]:',name) for name in names):issues.append('UNSAFE_MEMBER')
            if any(stat.S_ISLNK(info.external_attr>>16) for info in z.infolist()):issues.append('ZIP_SYMLINK')
            roots={name.split('/')[0] for name in names}
            if len(roots)!=1:issues.append('MULTIPLE_ROOTS')
            root=next(iter(roots),'')
            manifest_path=root+'/MANIFEST.json'
            if manifest_path not in names:issues.append('MANIFEST_MISSING')
            elif not issues:
                manifest=json.loads(z.read(manifest_path))
                if manifest.get('identity')!=root or manifest.get('status')!='UNADOPTED_CANDIDATE':issues.append('MANIFEST_IDENTITY_OR_STATUS')
                expected=set()
                for row in manifest['files']:
                    member=root+'/'+row['path']; expected.add(member)
                    if member not in names:issues.append('MISSING:'+member);continue
                    content=z.read(member)
                    if len(content)!=row['bytes'] or _sha(content)!=row['sha256']:issues.append('HASH_OR_SIZE:'+member)
                if set(names)-{manifest_path}!=expected:issues.append('UNLISTED_OR_MISSING_MEMBERS')
    except (ValueError,KeyError,TypeError,zipfile.BadZipFile,OSError,RuntimeError) as e:
        issues.append('UNREADABLE:'+str(e))
    return {'status':'STOP' if issues else 'STRUCTURAL_PASS','target':str(target), 'issues':issues,
            'scope':'MANIFEST_CONTENT_HASH_ZIP_LAYOUT_CRC_ONLY',
            'not_verified':['runtime capability','Project execution','semantic requirements','independent quality','adoption']}


if __name__=='__main__':
    import argparse
    p=argparse.ArgumentParser();p.add_argument('command',choices=['build','verify']);p.add_argument('--spec',type=Path);p.add_argument('--dest',type=Path);p.add_argument('--target',type=Path)
    a=p.parse_args();print(_json(forge_build(a.spec,a.dest) if a.command=='build' else forge_verify(a.target)))
