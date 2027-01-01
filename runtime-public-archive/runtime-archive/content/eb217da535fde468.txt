#!/usr/bin/env python3
"""Independent mechanical checks, informed by the separately supplied audit runtime.

Policy is read-only, with no attempt to execute a model-only audit as Python.
Results explicitly distinguish proven structural properties from semantic gaps.
"""
from __future__ import annotations
import hashlib
import json
import re
import stat
import zipfile
from pathlib import Path

MAX_SINGLE_FILE=50_000_000
MAX_ARCHIVE_UNCOMPRESSED=500_000_000


def digest(b:bytes)->str:
    return hashlib.sha256(b).hexdigest()


def _integrity_of_audit_runtime(path:Path)->dict:
    problems=[]
    with zipfile.ZipFile(path) as z:
        files={i.filename for i in z.infolist() if not i.is_dir()}
        m=[x for x in files if x.endswith('/manifest.json')]
        if len(m)!=1:raise ValueError('Audit runtime manifest missing or ambiguous')
        manifest=json.loads(z.read(m[0]));root=m[0].rsplit('/',1)[0]
        if manifest.get('runtime')!='ROBUSTNESS_AUDIT_RUNTIME_v002':raise ValueError('Unexpected audit runtime identity')
        tracked=set()
        for e in manifest['files']:
            p=root+'/'+e['path'];tracked.add(p)
            if p not in files or digest(z.read(p))!=e['sha256'] or len(z.read(p))!=e['bytes']:
                problems.append('AUDIT_SOURCE_HASH_MISMATCH:'+p)
        policy_path=root+'/runtime/ROBUSTNESS_AUDIT_RUNTIME_v002.md'
        if policy_path not in tracked or not any('## RULES' in z.read(policy_path).decode('utf8') for _ in [0]):
            problems.append('AUDIT_RULES_MISSING')
        if files-tracked-{m[0]}:problems.append('AUDIT_UNTRACKED_FILES')
        return {'runtime':manifest['runtime'],'source_sha256':digest(path.read_bytes()),'issues':problems,
                'note':'Integrity is relative to the supplied audit ZIP, not an external trust anchor'}


PACKAGE_MANIFEST_NAMES = {'MANIFEST.json', 'updated_manifest.json'}


def package_manifest_candidates(z:zipfile.ZipFile)->list[str]:
    """Recognize root or single-wrapper package contracts, not embedded reference manifests."""
    files={i.filename for i in z.infolist() if not i.is_dir()}
    top=sorted(files & PACKAGE_MANIFEST_NAMES)
    roots={n.split('/',1)[0] for n in files}
    if len(roots)==1 and all('/' in n for n in files):
        root=next(iter(roots))
        top += sorted(n for n in files if n.count('/')==1 and n.split('/',1)[0]==root and n.rsplit('/',1)[1] in PACKAGE_MANIFEST_NAMES)
    return top

def independent_audit(target:Path,audit_runtime:Path)->dict:
    try:
        policy=_integrity_of_audit_runtime(audit_runtime)
        if policy['issues']:
            return {'status':'HOLD','structural_status':'UNVERIFIED','audit_policy':policy,
                    'issues':policy['issues'],'not_verified':['target package']}
    except (ValueError,KeyError,TypeError,UnicodeError,zipfile.BadZipFile,OSError) as e:
        return {'status':'HOLD','structural_status':'UNVERIFIED','issues':['AUDIT_POLICY_UNAVAILABLE:'+str(e)],
                'not_verified':['target package']}
    issues=[];reproduced=[]
    try:
        with zipfile.ZipFile(target) as z:
            items=z.infolist();names=[i.filename for i in items]
            if not items:issues.append('ZIP_EMPTY')
            if len(set(names))!=len(names):issues.append('ZIP_DUPLICATE_MEMBER')
            if sum(i.file_size for i in items)>MAX_ARCHIVE_UNCOMPRESSED:
                issues.append('ZIP_TOTAL_SIZE_EXCEEDED')
            for i in items:
                n=i.filename
                if n.startswith('/') or '..' in n.split('/') or '\\' in n or re.match(r'^[A-Za-z]:',n):
                    issues.append('ZIP_UNSAFE_MEMBER:'+n)
                if stat.S_ISLNK(i.external_attr>>16):issues.append('ZIP_SYMLINK_MEMBER:'+n)
                if i.file_size>MAX_SINGLE_FILE:issues.append('ZIP_SINGLE_FILE_TOO_LARGE:'+n)
                if i.compress_size and i.file_size/i.compress_size>10000:issues.append('ZIP_SUSPICIOUS_RATIO:'+n)
            if not issues:
                bad=z.testzip()
                if bad:issues.append('ZIP_CRC_FAIL:'+bad)
                else:reproduced.append('ALL_MEMBER_CRC_PASS')
            # Some Runtimes have a root-level MANIFEST.json, while forge
            # candidates have <artifact>/MANIFEST.json. Both must be audited.
            ms=package_manifest_candidates(z)
            file_names={i.filename for i in items if not i.is_dir()}
            if len(ms)==1 and not issues:
                manifest=json.loads(z.read(ms[0]))
                root=(ms[0].rsplit('/',1)[0]+'/' if '/' in ms[0] else '')
                declared_identity=root.rstrip('/')
                if root and (manifest.get('runtime') not in (None,declared_identity)
                             and manifest.get('identity') not in (None,declared_identity)):
                    issues.append('MANIFEST_ID_MISMATCH')
                entries=manifest.get('files')
                if not isinstance(entries,list):
                    issues.append('MANIFEST_FILES_INVALID')
                else:
                    seen=set()
                    for e in entries:
                        if not isinstance(e,dict) or not isinstance(e.get('path'),str):
                            issues.append('MANIFEST_ENTRY_INVALID');continue
                        path=e['path']
                        if (not path or path.startswith('/') or '\\' in path
                                or '..' in path.split('/') or path==ms[0].rsplit('/',1)[-1]):
                            issues.append('MANIFEST_ENTRY_UNSAFE:'+path);continue
                        n=root+path
                        if n in seen:issues.append('MANIFEST_DUPLICATE_ENTRY:'+n)
                        seen.add(n)
                        if n not in file_names:issues.append('MANIFEST_MISSING_FILE:'+n)
                        elif len(z.read(n))!=e.get('bytes') or digest(z.read(n))!=e.get('sha256'):
                            issues.append('MANIFEST_HASH_MISMATCH:'+n)
                    if file_names-{ms[0]}!=seen:issues.append('MANIFEST_COVERAGE_MISMATCH')
                    for count_field in ('file_count','file_count_excluding_updated_manifest'):
                        if count_field in manifest and (type(manifest[count_field]) is not int or manifest[count_field]!=len(entries)):
                            issues.append('MANIFEST_COUNT_MISMATCH:'+count_field)
                    if not issues:reproduced.append('MANIFEST_CONTENT_HASHES_PASS')
            elif len(ms)>1:issues.append('MULTIPLE_MANIFESTS')
            elif len(ms)==0:reproduced.append('MANIFEST_NOT_PRESENT_NOT_ASSUMED')
    except (ValueError,TypeError,KeyError,UnicodeError,zipfile.BadZipFile,OSError,RuntimeError) as e:
        issues.append('PACKAGE_INSPECTION_ERROR:'+str(e))
    return {'status':'FAIL' if issues else 'UNVERIFIED',
            'structural_status':'FAIL' if issues else 'PASS',
            'target':str(target),'sha256':digest(target.read_bytes()) if target.is_file() else None,
            'audit_policy':policy,'reproduced_claims':reproduced,
            'new_findings':issues,
            'false_positive_exclusions':['No assumptions about business semantics or live permissions'],
            'trust_boundary':'Read-only ZIP/package inspection, separate policy file, same execution environment',
            'not_verified':['independent model reasoning','domain semantics','live Project boot','user approval/adoption','runtime operation behavior'],
            'notes':['UNVERIFIED overall is intentional: structural PASS is not a full independent quality PASS']}


if __name__=='__main__':
    import argparse
    p=argparse.ArgumentParser();p.add_argument('--target',type=Path,required=True);p.add_argument('--audit-runtime',type=Path,required=True)
    a=p.parse_args();print(json.dumps(independent_audit(a.target,a.audit_runtime),ensure_ascii=False,indent=2))
