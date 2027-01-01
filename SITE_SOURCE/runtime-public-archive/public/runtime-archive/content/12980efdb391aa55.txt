#!/usr/bin/env python3
"""Candidate structural preflight for an externally declared Project contract.

Never issues authorization, adoption or filesystem access restrictions. Standard library only.
No project shelf IDs, filenames, or version numbers are hardcoded into this engine.
"""
import argparse, fnmatch, hashlib, json, pathlib, stat, sys, zipfile

def digest(b):return hashlib.sha256(b).hexdigest()
def check_zip(path):
    issues=[]
    try:
        with zipfile.ZipFile(path) as z:
            infos=z.infolist();names=[x.filename for x in infos]
            if not names or len(set(names))!=len(names):issues.append('EMPTY_OR_DUPLICATED_ZIP_MEMBERS')
            if sum(x.file_size for x in infos)>100_000_000:issues.append('ZIP_SIZE_LIMIT')
            for item in infos:
                n=item.filename; p=pathlib.PurePosixPath(n)
                if n.startswith('/') or '\\' in n or '..' in p.parts or ':' in p.parts[0]: issues.append('UNSAFE_MEMBER:'+n)
                if stat.S_ISLNK(item.external_attr>>16): issues.append('SYMLINK_MEMBER:'+n)
                if item.file_size>20_000_000 or (item.compress_size and item.file_size/item.compress_size>10000): issues.append('SUSPICIOUS_SIZE:'+n)
            if issues:return None,issues
            if z.testzip() is not None:issues.append('CRC_FAIL')
            if 'MANIFEST.json' not in names:issues.append('MISSING_MANIFEST')
            if 'SHELF_IDENTITY.json' not in names:issues.append('MISSING_IDENTITY')
            if issues:return None,issues
            m=json.loads(z.read('MANIFEST.json'));identity=json.loads(z.read('SHELF_IDENTITY.json'))
            if len(m.get('files',[]))!=m.get('file_count'):
                issues.append('MANIFEST_COUNT_MISMATCH')
            if set(names)!=set(x.get('path') for x in m.get('files',[]))|{'MANIFEST.json'}:
                issues.append('MANIFEST_FILESET_MISMATCH')
            for x in m.get('files',[]):
                n=x['path'];blob=z.read(n)
                if x['bytes']!=len(blob) or digest(blob)!=x['sha256']:issues.append('MANIFEST_HASH_MISMATCH:'+n)
            return identity,issues
    except (OSError,zipfile.BadZipFile,KeyError,ValueError,TypeError,json.JSONDecodeError) as e:
        return None,['ZIP_INVALID:'+str(e)]

def assess(runtime_root,mount_dir,control_archive):
    issues=[];rows=[]
    runtime_root=pathlib.Path(runtime_root);mount_dir=pathlib.Path(mount_dir)
    try:
        ident=json.loads((runtime_root/'RUNTIME_IDENTITY.json').read_text(encoding='utf8'))
    except (ValueError,OSError) as e:
        return {'status':'STOP','issues':['RUNTIME_IDENTITY_UNREADABLE:'+str(e)],'shelves':[]}
    control=mount_dir/control_archive
    control_id,err=check_zip(control)
    if err:return {'status':'STOP','issues':['CONTROL_'+x for x in err],'shelves':[]}
    try:
        with zipfile.ZipFile(control) as z:
            profile=json.loads(z.read('CONTROL_PROFILE.json'))
    except (ValueError,KeyError,OSError,zipfile.BadZipFile) as e:
        return {'status':'STOP','issues':['CONTROL_PROFILE_INVALID:'+str(e)],'shelves':[]}
    if profile.get('schema')!='RUNTIME_PROJECT_CONTROL_V001':issues.append('CONTROL_SCHEMA_MISMATCH')
    if profile.get('requires_runtime',{}).get('runtime_id')!=ident.get('runtime_id'):issues.append('RUNTIME_ID_MISMATCH')
    if profile.get('requires_runtime',{}).get('interface') not in ident.get('interface_contracts',[]):issues.append('RUNTIME_INTERFACE_MISMATCH')
    if profile.get('requires_runtime',{}).get('role')!=ident.get('role'):issues.append('RUNTIME_ROLE_MISMATCH')
    if control_id.get('interface')!=profile.get('control_interface'):issues.append('CONTROL_INTERFACE_MISMATCH')
    if control_id.get('project_namespace')!=profile.get('project_namespace'):issues.append('CONTROL_PROJECT_MISMATCH')
    for route in profile.get('required_shelves',[]):
        pattern=route['pattern'];matches=sorted(p for p in mount_dir.iterdir() if p.is_file() and fnmatch.fnmatchcase(p.name,pattern)) if mount_dir.is_dir() else []
        if len(matches)!=1:
            issues.append('SHELF_NOT_UNIQUE:'+pattern+':'+str(len(matches)));continue
        p=matches[0];sid,errs=check_zip(p)
        if errs:issues.extend(p.name+':'+e for e in errs);continue
        if sid.get('interface')!=route.get('interface'):issues.append('SHELF_INTERFACE_MISMATCH:'+p.name)
        if sid.get('shelf_id')!=route.get('shelf_id'):issues.append('SHELF_ID_MISMATCH:'+p.name)
        if sid.get('project_namespace')!=profile.get('project_namespace'):issues.append('SHELF_PROJECT_MISMATCH:'+p.name)
        rows.append({'file':p.name,'sha256':digest(p.read_bytes()),'shelf_id':sid['shelf_id'],'interface':sid['interface']})
    if len(set(row['file'] for row in rows))!=len(rows):issues.append('DUPLICATE_ROUTE_FILE')
    return {'status':'STOP' if issues else 'STRUCTURAL_PASS_CANDIDATE_ONLY',
      'scope':'READ_ONLY_ZIP_MANIFEST_AND_DECLARED_INTERFACE','issues':issues,
      'shelves':rows,'not_verified':['host attachment','real permission enforcement','human approval','external changes','canon adoption','correctness of individual runtime domain logic']}

def main(argv=None):
    ap=argparse.ArgumentParser();ap.add_argument('--runtime',required=True);ap.add_argument('--mount-dir',required=True);ap.add_argument('--control',required=True);args=ap.parse_args(argv)
    r=assess(args.runtime,args.mount_dir,args.control);print(json.dumps(r,ensure_ascii=False,indent=2));return 0 if r['status']=='STRUCTURAL_PASS_CANDIDATE_ONLY' else 2
if __name__=='__main__':sys.exit(main())
