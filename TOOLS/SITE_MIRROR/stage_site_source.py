#!/usr/bin/env python3
"""Stage a Git canonical site tree into its existing authorized Sites checkout.

This intentionally does not authenticate, push, save or publish. The owner-authorized
Sites workflow performs the tests, packaging, and deployment. Provider identity and
private historical migration notes are never copied to the public Git repository.
"""
import argparse, hashlib, json, pathlib, subprocess

def git(repo,*args):
    return subprocess.check_output(['git','-C',str(repo),*args])

def reserved(name):
    return name.startswith('.openai/') or name.startswith('docs/TMP_')

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--repo',required=True);p.add_argument('--slug',required=True);p.add_argument('--checkout',required=True)
    p.add_argument('--expected-site-head',required=True);p.add_argument('--check-only',action='store_true')
    a=p.parse_args();repo=pathlib.Path(a.repo).resolve()
    from warehouse_mount import mount
    with mount(repo,committed=True) as view:
        stage(a,view)

def stage(a,view):
    repo=view.repo;dest=pathlib.Path(a.checkout).resolve()
    hosts=json.loads(pathlib.Path(__file__).with_name('portable-hosts.json').read_text())
    if a.slug not in {s['slug'] for s in hosts['sites']}:raise SystemExit('unknown site')
    if git(dest,'rev-parse','HEAD').decode().strip()!=a.expected_site_head:raise SystemExit('Sites source HEAD differs; stop, inspect drift')
    if git(dest,'status','--porcelain','--untracked-files=no').strip():raise SystemExit('Sites checkout has tracked changes; stop')
    if not (dest/'.openai/hosting.json').is_file():raise SystemExit('missing provider manifest')
    items={}
    for row in git(repo,'ls-tree','-rz','HEAD:SITE_SOURCE/'+a.slug).split(b'\0'):
        if not row:continue
        meta,name=row.split(b'\t',1);mode,kind,sha=meta.decode().split();name=name.decode('utf-8')
        path=pathlib.PurePosixPath(name)
        if kind!='blob' or mode not in ('100644','100755') or path.is_absolute() or '..' in path.parts or reserved(name):raise SystemExit('invalid source entry: '+name)
        items[name]=(mode,sha)
    common=hosts['shared_source'];shared=[]
    for name in common['files']:
        spec='HEAD:SITE_SOURCE/'+common['slug']+'/'+name
        sha=git(repo,'rev-parse',spec).decode().strip();shared.append(name+':'+sha)
        if a.slug!=common['slug']:
            if name in items:raise SystemExit('duplicate common source '+name)
            items[name]=('100644',sha)
    shared_digest=hashlib.sha256(('\n'.join(shared)+'\n').encode()).hexdigest()
    if 'package.json' not in items or 'app/page.tsx' not in items:raise SystemExit('incomplete source')
    tracked={b.decode('utf-8') for b in git(dest,'ls-files','-z').split(b'\0') if b}
    removals=sorted(n for n in tracked-items.keys() if not reserved(n))
    changed=[]
    for name,(mode,sha) in items.items():
        target=dest/name
        if not target.resolve().is_relative_to(dest) or target.is_symlink():raise SystemExit('unsafe path '+name)
        data=git(repo,'cat-file','blob',sha);actual=hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
        if actual!=sha:raise SystemExit('blob hash mismatch '+name)
        if not target.is_file() or target.read_bytes()!=data or bool(target.stat().st_mode & 0o111)!=(mode=='100755'):
            changed.append(name)
            if not a.check_only:
                target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data);target.chmod(0o755 if mode=='100755' else 0o644)
    if not a.check_only:
        for name in removals:
            target=dest/name
            if target.is_file():target.unlink()
    print(json.dumps({'site':a.slug,'git_commit':view.site_commit,'warehouse_commit':view.warehouse_commit,'git_tree':git(repo,'rev-parse','HEAD:SITE_SOURCE/'+a.slug).decode().strip(),'shared_digest':shared_digest,'files':len(items),'changed':changed,'removed':removals,'check_only':a.check_only},ensure_ascii=False))
if __name__=='__main__':main()
