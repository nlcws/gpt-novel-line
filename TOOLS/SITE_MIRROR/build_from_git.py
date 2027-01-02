#!/usr/bin/env python3
"""Build Pages from the Git-controlled site source, never from live GPT Sites."""
import argparse, concurrent.futures, json, os, pathlib, shutil, subprocess, sys, tempfile, time, urllib.request
ROOT=pathlib.Path(__file__).resolve().parent
CONFIG=json.loads((ROOT/'portable-hosts.json').read_text())
HOSTS=CONFIG['sites']

def run(cmd, cwd=None, env=None, **kwargs):
    return subprocess.run(cmd,cwd=cwd,env=env,check=True,**kwargs)

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--repo',required=True);ap.add_argument('--out',required=True);ap.add_argument('--previous')
    args=ap.parse_args();repo=pathlib.Path(args.repo).resolve();out=pathlib.Path(args.out).resolve()
    source=repo/'SITE_SOURCE'
    # Do not check one working tree then build another committed source.
    dirty=subprocess.check_output(['git','-C',str(repo),'status','--porcelain','--','SITE_SOURCE','RUNTIME','RUNTIME_ZIP','STABLE_RELEASE_20261230.json','TOOLS/SITE_MIRROR/warehouse-lock.json'],text=True)
    if dirty.strip():raise RuntimeError('site input has uncommitted changes')
    from warehouse_mount import mount
    with mount(repo,committed=True) as view:
        return build(args,view,out)

def build(args,view,out):
    repo=view.repo
    from index_gate import verify_source,verify_built
    verify_source(repo)
    with tempfile.TemporaryDirectory(prefix='git-site-build-') as tmp:
        root=pathlib.Path(tmp);processes=[];logs=[]
        try:
            builds=[]
            for i,site in enumerate(HOSTS):
                slug=site['slug'];p=root/slug
                # Read the exact tracked site source. No credentials, runtime state or
                # private site metadata is required for a local build.
                p.mkdir()
                archive=subprocess.Popen(['git','-C',str(repo),'archive','HEAD','SITE_SOURCE/'+slug],stdout=subprocess.PIPE)
                run(['tar','-x','--strip-components=2','-C',str(p),'-f','-'],stdin=archive.stdout)
                archive.stdout.close()
                if archive.wait()!=0:raise RuntimeError('source archive failed: '+slug)
                (p/'.openai').mkdir(exist_ok=True)
                (p/'.openai/hosting.json').write_text(json.dumps({'project_id':'git-local-build','d1':None,'r2':None}))
                builds.append((site,p,18100+i))

            # One canonical common shell; all other destinations consume copies.
            common=CONFIG['shared_source'];common_root=root/common['slug']
            for site,p,port in builds:
                if p==common_root:continue
                for name in common['files']:
                    target=p/name
                    if target.exists():raise RuntimeError('duplicate common source: '+str(target))
                    target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(common_root/name,target)
            def build(row):
                site,p,port=row
                print('Building '+site['slug'],flush=True)
                run(['npm','run','install:ci'],cwd=p)
                run(['npm','run','build'],cwd=p)
                cfg=p/'dist/server/wrangler.json'
                d=json.loads(cfg.read_text());d['assets']['binding']='ASSETS'
                cfg.write_text(json.dumps(d))
                return row
            with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
                list(pool.map(build,builds))
            env={**os.environ,'WRANGLER_SEND_METRICS':'false'}
            for site,p,port in builds:
                log=(p/'local-server.log').open('w');logs.append(log)
                processes.append(subprocess.Popen(['bash','scripts/sites-env.sh','--','./node_modules/.bin/wrangler','dev','--local','--config','dist/server/wrangler.json','--ip','127.0.0.1','--port',str(port),'--inspector-port','0'],cwd=p,env=env,stdout=log,stderr=subprocess.STDOUT))
            opener=urllib.request.build_opener(urllib.request.ProxyHandler({}))
            deadline=time.monotonic()+120
            for (site,p,port),proc in zip(builds,processes):
                while True:
                    if proc.poll() is not None or time.monotonic()>deadline:
                        print((p/'local-server.log').read_text()[-6000:],file=sys.stderr)
                        raise RuntimeError('Git-local server unavailable: '+site['slug'])
                    try:
                        with opener.open(f'http://127.0.0.1:{port}/',timeout=5) as res:
                            if res.status==200:break
                    except (OSError,urllib.error.URLError):pass
                    time.sleep(1)
            env['GIT_SITE_ORIGINS']=json.dumps({site['primary']:f'http://127.0.0.1:{port}' for site,p,port in builds})
            command=[sys.executable,str(ROOT/'sync.py'),'--repo',str(repo),'--out',str(out),'--workers','12']
            if args.previous:command+=['--previous',str(pathlib.Path(args.previous).resolve())]
            run(command,env=env)
            from article_library import build as build_articles, finish as finish_articles
            article_urls=build_articles(repo,out)
            run([sys.executable,str(ROOT/'enhance.py'),str(out)],env=env)
            finish_articles(repo,out,article_urls)
            from git_only_publication import publish
            publish(out)
            # Bind the verified artifact to the actual immutable Git input, not
            # to the most recent main head at an arbitrary later time.
            manifest=out/'mirror-manifest.json'
            data=json.loads(manifest.read_text())
            def revision(ref):return subprocess.check_output(['git','-C',str(repo),'rev-parse',ref],text=True).strip()
            data['git_source']={'commit':view.site_commit,'warehouse_commit':view.warehouse_commit,'site_source_tree':revision('HEAD:SITE_SOURCE'),'sites':{s['slug']:revision('HEAD:SITE_SOURCE/'+s['slug']) for s in HOSTS}}
            manifest.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
            verify_built(out,repo)

        finally:
            for proc in processes:
                if proc.poll() is None:proc.terminate()
            for proc in processes:
                try:proc.wait(timeout=10)
                except subprocess.TimeoutExpired:proc.kill();proc.wait()
            for log in logs:log.close()
if __name__=='__main__':main()
