"""Materialize the commit-pinned public warehouse in a disposable source view.

Nothing in the warehouse or site checkout is mutated. The combined Git tree is
used for builds/native staging; its synthetic commit is never pushed.
"""
from contextlib import contextmanager
from dataclasses import dataclass
from pathlib import Path, PurePosixPath
import hashlib,json,re,shutil,subprocess,tempfile
LOCK=Path('TOOLS/SITE_MIRROR/warehouse-lock.json')
URL='https://github.com/nlcws/runtime-public-archive.git'
HEX=re.compile(r'[0-9a-f]{40}')
@dataclass(frozen=True)
class View:
 repo:Path
 site_commit:str|None
 warehouse_commit:str|None

def git(repo,*args):
 return subprocess.check_output(['git','-C',str(repo),*args],stderr=None).decode('utf-8').strip()
def run(*args):subprocess.run(list(args),check=True)
def require(ok,reason):
 if not ok:raise ValueError('WAREHOUSE_STOP: '+reason)
def valid_path(p):
 return isinstance(p,str) and bool(p) and not p.startswith('/') and '\\' not in p and all(x not in ('','.','..','.git') for x in p.split('/'))
def valid_lock(lock):
 require(lock.get('schema')=='GNL_WAREHOUSE_LOCK_V1' and lock.get('repository')==URL,'unexpected warehouse repository/schema')
 require(HEX.fullmatch(lock.get('commit','')),'invalid commit pin')
 rows=lock.get('items');require(isinstance(rows,list) and rows,'empty paths')
 targets=[];sources=[]
 for item in rows:
  p=item.get('path');q=item.get('warehouse_path')
  require(valid_path(p) and valid_path(q),'unsafe path')
  require(p in ('RUNTIME','RUNTIME_ZIP','SITE_SOURCE/runtime-public-archive/public/runtime-archive','SITE_SOURCE/gpt-novel-line-portal/public/verification-materials','SITE_SOURCE/ai-image-runtime/public/downloads','SITE_SOURCE/business-librarian-runtime/public/downloads','SITE_SOURCE/ai-agent-operations/public/kc90','SITE_SOURCE/ai-agent-operations/public/patches'),'unexpected destination '+p)
  expected=p.replace('SITE_SOURCE/','PUBLIC_PAYLOAD/',1).replace('/public/','/',1) if p.startswith('SITE_SOURCE/') else p
  require(q==expected,'unexpected warehouse source mapping '+q)
  require(HEX.fullmatch(item.get('sha','')) and (item.get('mode'),item.get('type')) in [('040000','tree'),('100644','blob'),('100755','blob')],'invalid object pin')
  require(isinstance(item.get('files'),int) and item['files']>0 and isinstance(item.get('bytes'),int) and item['bytes']>=0,'invalid object count')
  targets.append(p);sources.append(q)
 for items in (targets,sources):
  require(all(a!=b and not a.startswith(b+'/') and not b.startswith(a+'/') for i,a in enumerate(items) for b in items[i+1:]),'overlapping warehouse paths')
 return rows
def check_objects(repo,ref,rows):
 for x in rows:
  q=x['warehouse_path'];actual=git(repo,'rev-parse',ref+':'+q)
  require(actual==x['sha'],'object SHA mismatch '+q)
  z=git(repo,'ls-tree','-r','-l',ref,q).splitlines()
  require(len(z)==x['files'] and all(line.split('\t',1)[0].split()[0] in ('100644','100755') for line in z),'object count/mode mismatch '+q)
  require(sum(int(line.split('\t',1)[0].split()[-1]) for line in z)==x['bytes'],'object byte count mismatch '+q)
def _load(repo,committed):
 p=repo/LOCK
 if not p.is_file():return None
 if committed:
  require(git(repo,'status','--porcelain','--',str(LOCK))=='','uncommitted warehouse lock')
  raw=git(repo,'show','HEAD:'+str(LOCK))
 else:raw=p.read_text(encoding='utf-8')
 lock=json.loads(raw);valid_lock(lock);return lock
@contextmanager
def mount(repo,*,committed=False):
 repo=Path(repo).resolve();lock=_load(repo,committed)
 if not lock:
  yield View(repo,git(repo,'rev-parse','HEAD') if committed else None,None);return
 rows=valid_lock(lock);pin=lock['commit'];release=lock.get('release_index')
 require(isinstance(release,dict) and release.get('path')=='STABLE_RELEASE_20261230.json' and release.get('warehouse_path')==release['path'] and release.get('type')=='blob' and release.get('mode')=='100644' and HEX.fullmatch(release.get('sha','')) and release.get('files')==1 and isinstance(release.get('bytes'),int),'invalid release index pin')
 ref_data=(repo/release['path']).read_bytes()
 require(len(ref_data)==release['bytes'] and hashlib.sha1(b'blob '+str(len(ref_data)).encode()+b'\0'+ref_data).hexdigest()==release['sha'],'site release index differs from pinned warehouse')
 checks=rows+[release]
 site_head=git(repo,'rev-parse','HEAD') if committed else None
 for x in rows:require(not (repo/x['path']).exists(),'warehouse payload also exists in site checkout: '+x['path'])
 with tempfile.TemporaryDirectory(prefix='gnl-warehouse-') as t:
  root=Path(t);dest=root/'site'
  if committed:
   # Build/native deploy reads exactly the committed source rather than current working changes.
   run('git','clone','--quiet','--shared','--no-checkout',str(repo),str(dest))
   run('git','-C',str(dest),'checkout','--quiet','--detach',site_head)
   run('git','-C',str(dest),'fetch','--quiet','--depth','1','--no-tags',URL,pin)
   require(git(dest,'rev-parse','FETCH_HEAD')==pin,'incorrect fetched revision')
   check_objects(dest,pin,checks)
   for x in rows:
    target=x['path'];sha=x['sha']
    require(not (dest/target).exists(),'committed target collision '+target)
    if x['type']=='tree':run('git','-C',str(dest),'read-tree','--prefix='+target+'/',sha)
    else:run('git','-C',str(dest),'update-index','--add','--cacheinfo',x['mode']+','+sha+','+target)
   run('git','-C',str(dest),'checkout-index','-a','-f')
   run('git','-C',str(dest),'-c','user.name=Git publication assembler','-c','user.email=publication@invalid.local','-c','commit.gpgsign=false','commit','--quiet','-m','Assemble pinned warehouse for verification (local only)')
   require(git(dest,'status','--porcelain')=='','assembled checkout dirty')
   for x in rows:require(git(dest,'rev-parse','HEAD:'+x['path'])==x['sha'],'assembled path hash mismatch '+x['path'])
  else:
   # Source gate supports unpublished working-tree edits; warehouse paths still come only from the pin.
   shutil.copytree(repo,dest,ignore=shutil.ignore_patterns('.git','node_modules','__pycache__','.pytest_cache'))
   wh=root/'warehouse';run('git','init','--quiet',str(wh))
   run('git','-C',str(wh),'fetch','--quiet','--depth','1','--no-tags',URL,pin)
   require(git(wh,'rev-parse','FETCH_HEAD')==pin,'incorrect fetched revision')
   check_objects(wh,pin,checks);run('git','-C',str(wh),'checkout','--quiet','--detach',pin)
   for x in rows:
    target=dest/x['path'];source=wh/x['warehouse_path'];require(not target.exists(),'source path collision '+x['path'])
    target.parent.mkdir(parents=True,exist_ok=True)
    if x['type']=='tree':shutil.copytree(source,target)
    else:shutil.copy2(source,target)
  print(f'WAREHOUSE_GATE=PASS pin={pin} paths={len(rows)} files={sum(x["files"] for x in rows)} bytes={sum(x["bytes"] for x in rows)}')
  yield View(dest,site_head,pin)
