"""Local read-only connection evidence. Explicit current files only; not authority, boot or host persistence."""
import io, json, hashlib, zipfile, argparse
from pathlib import Path, PurePosixPath
from shared_boundary import archive_entries, key_state, MANAGERS, CREATORS

def sha(b): return hashlib.sha256(b).hexdigest()
def require(test,code):
    if not test: raise ValueError(code)
def entries(p): return archive_entries(p.read_bytes(),[512*1024*1024,100000])
def one_suffix(es,s):
    ns=[n for n in es if n==s or n.endswith('/'+s)]
    require(len(ns)==1,'MISSING_OR_AMBIGUOUS:'+s); return ns[0]
def manifest(es,s):
    n=one_suffix(es,s); d=json.loads(es[n]); prefix=n[:-len(s)]; rows=d['files']; paths=[prefix+r['path'] for r in rows]
    require(len(paths)==len(set(paths)) and set(paths)==set(es)-{n},'MANIFEST_SCOPE:'+s)
    for p,r in zip(paths,rows): require(len(es[p])==r['bytes'] and sha(es[p])==r['sha256'],'MANIFEST_HASH:'+p)
    return d,len(rows)
def resolve(runtime, project, gs, cs, keys):
    require(runtime in MANAGERS|CREATORS,'UNKNOWN_RUNTIME')
    result={'runtime_id':runtime,'project_id':project,'external_keys':key_state(runtime,project,keys),'boot_certified':False,'authority_granted':False,'db_write':False}
    if runtime in CREATORS and not gs and not cs:
        return {**result,'state':'STANDALONE_OPTIONAL_CONNECTION_ABSENT'}
    require(len(cs)==1,'COMMON_C_MISSING_OR_AMBIGUOUS')
    c=entries(cs[0]); cm,n=manifest(c,'00_READ_FIRST/COMMON_C_MANIFEST.json'); require(cm['id']=='000_C','CONTROL_ID')
    dp='00_READ_FIRST/RUNTIME_DIRECT_DISPATCH.json'; d=json.loads(c[dp]); require(d['control_shelf']=='000_C','CONTROL_DISPATCH_ID')
    deps={}
    for section in ('dependencies','routes'):
        for k,row in d[section].items():
            p=row['path']; require(p in c and sha(c[p])==row['sha256'],'DISPATCH_HASH:'+k)
            deps[k]={'path':p,'sha256':row['sha256'],'resolved':True,'sha256Verified':True}
    result['control']={'archive_sha256':sha(cs[0].read_bytes()),'manifest_count':n,'dispatch_path':'000_C/'+dp,'dispatch_sha256':sha(c[dp]),'targets':deps}
    if runtime in CREATORS:
        # A creator does not inherit any manager's G or authority.
        return {**result,'state':'OPTIONAL_CONTROL_RESOLVED_NOT_DB_CONNECTED'}
    matches=[]
    for g in gs:
        es=entries(g); p=one_suffix(es,'GATE/PROJECT_GATE.json'); gate=json.loads(es[p]);
        if gate.get('runtime_id')==runtime: matches.append((g,es,p,gate))
    require(len(matches)==1,'ROLE_GATE_MISSING_OR_AMBIGUOUS')
    g,es,p,gate=matches[0]; require(gate.get('interface')=='PROJECT_GATE' and gate.get('project_id')==project,'PROJECT_GATE_IDENTITY')
    require(gate['control']['logical_id']=='000_C' and gate['control']['dispatch_path']==dp and gate['control']['peer_release_pin'] is False,'G_CONTROL_CONTRACT')
    rel=gate['authority_source']; require(rel=='GATE/ROLE_CONTRACT.json','ROLE_CONTRACT_PATH')
    rp=p[:-len('GATE/PROJECT_GATE.json')]+rel; role=json.loads(es[rp]); require(isinstance(role,dict),'ROLE_CONTRACT_INVALID')
    for dep in gate['required_dispatch_dependencies']: require(dep in d['dependencies'],'MISSING_CAPABILITY:'+dep)
    result['gate']={'path':p,'role_path':rp,'archive_sha256':sha(g.read_bytes()),'gate_sha256':sha(es[p]),'role_sha256':sha(es[rp]),'interface':gate['interface'],'role_gate_interface':gate.get('role_gate_interface'),'runtime_id':runtime,'shelf_id':gate['shelf_id'],'required_shelves':gate['required_semantic_shelves'],'db':gate.get('db')}
    return {**result,'state':'G_AND_C_RESOLVED_NOT_BOOT_CERTIFIED'}

def main():
    a=argparse.ArgumentParser(); a.add_argument('--runtime',required=True); a.add_argument('--project',required=True); a.add_argument('--g',action='append',type=Path,default=[]); a.add_argument('--c',action='append',type=Path,default=[]); a.add_argument('--keys',action='append',type=Path,default=[]); x=a.parse_args()
    try: r=resolve(x.runtime,x.project,x.g,x.c,[p.read_bytes() for p in x.keys]); print(json.dumps(r,ensure_ascii=False,indent=2))
    except (ValueError,KeyError,OSError,zipfile.BadZipFile,TypeError) as e: print(json.dumps({'state':'STOP','reason':str(e),'boot_certified':False})); raise SystemExit(1)
if __name__=='__main__':main()
