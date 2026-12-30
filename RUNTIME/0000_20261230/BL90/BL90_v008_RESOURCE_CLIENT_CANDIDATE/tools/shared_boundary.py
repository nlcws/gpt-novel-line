"""Reference implementation for the shared boundary, not an installed Runtime.
No external-service calls, no DB mutations, no adoption, no writes to source mounts.
"""
import hashlib, io, json, re, stat, zipfile
from pathlib import PurePosixPath

MANAGERS = frozenset({'DS90','BL90','IM80','KOUSEI_KOUBOU'})
CREATORS = frozenset({'PW90','NW22','TS90'})
KEY_FILE = 'PROJECT_EXTERNAL_KEYS.json'
SERVICE_FIELDS = {'dropbox': ('folder',), 'paper': ('document_id',), 'notion': ('page_id',), 'slack': ('channel_id',)}
class BoundaryError(ValueError): pass

def require(ok, code):
    if not ok: raise BoundaryError(code)

def sha(b): return hashlib.sha256(b).hexdigest()

def validate_keys(doc, project):
    require(isinstance(doc,dict) and set(doc)=={'project_id','services'},'KEY_DOCUMENT_SHAPE')
    require(isinstance(project,str) and project.strip() and doc['project_id']==project,'PROJECT_MISMATCH')
    services=doc['services']; require(isinstance(services,dict) and set(services)==set(SERVICE_FIELDS),'SERVICE_SET')
    for service,fields in SERVICE_FIELDS.items():
        row=services[service]
        require(isinstance(row,dict) and set(row)=={'enabled',*fields},'SERVICE_FIELDS:'+service)
        require(type(row['enabled']) is bool,'SERVICE_ENABLED:'+service)
        for f in fields:
            v=row[f]
            require((row['enabled'] and isinstance(v,str) and bool(v.strip()) and len(v)<=1024) or (not row['enabled'] and v is None),'SERVICE_LOCATOR:'+service)
            if isinstance(v,str):
                require(not re.search(r'(?i)(access_token|refresh_token|api[_-]?key|password|authorization|bearer\s|[?&#](?:token|key|sig)=)',v),'CREDENTIAL_LIKE_LOCATOR:'+service)
    return doc

def build_keys(project, answers):
    # All four choices must be explicit, including disabled. No guessed IDs.
    require(isinstance(answers,dict) and set(answers)==set(SERVICE_FIELDS),'EXPLICIT_CHOICES_REQUIRED')
    return validate_keys({'project_id':project,'services':answers},project)

def key_state(runtime_id,project,documents):
    require(runtime_id in MANAGERS|CREATORS,'UNKNOWN_RUNTIME')
    # documents must come from actual current Project inputs, not memory.
    if len(documents)==0:
        return {'state':'ASK_ONCE_IF_PROJECT_FIRST_BOOT' if runtime_id in MANAGERS else 'DISABLED_NO_FILE','runtime_boot_allowed':True,'services':{}}
    if len(documents)!=1:
        return {'state':'AMBIGUOUS_EXTERNAL_KEYS','runtime_boot_allowed':True,'services':{}}
    try:
        doc=validate_keys(json.loads(documents[0]),project)
    except (ValueError,TypeError,UnicodeError) as e:
        return {'state':'INVALID_EXTERNAL_KEYS','runtime_boot_allowed':True,'services':{}}
    return {'state':'CONFIGURED' if any(r['enabled'] for r in doc['services'].values()) else 'DISABLED_EXPLICIT','runtime_boot_allowed':True,'services':doc['services'],'connection_verified':False}

# Package classification based on manifest identity and actual package entrypoint.
# Known exact hashes additionally protect against renamed or wrapped copies.
FAMILY=re.compile(r'(?i)^(DS90|BL90|IM80|PW90|NW22|TS90|KOUSEI[_-]KOUBOU|KOSEI|KC90)(?:$|[-_.])')
IDENTITY_FILES={'RUNTIME_IDENTITY.json','RUNTIME_FILE_MANIFEST.json','updated_manifest.json','MANIFEST.json','manifest.json','package.json'}
IDENTITY_KEYS={'runtime_id','runtime','runtimeVersion','packageVersion','package_version','package','name'}

def safe_member(name):
    parts=name.rstrip('/').split('/')
    return bool(parts) and all(x not in ('','.','..') for x in parts) and '\\' not in name and ':' not in name and not name.startswith('/')

def archive_entries(data, budget):
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        infos=z.infolist(); names=[i.filename for i in infos]
        require(len(names)==len(set(names)),'DUPLICATE_ZIP_ENTRY')
        for i in infos:
            require(safe_member(i.filename) and not stat.S_ISLNK(i.external_attr>>16),'UNSAFE_ZIP_ENTRY:'+i.filename)
            budget[0]-=i.file_size; budget[1]-=1
            require(budget[0]>=0 and budget[1]>=0,'ARCHIVE_INSPECTION_LIMIT')
        return {i.filename:z.read(i) for i in infos if not i.is_dir()}

def runtime_identity(entries):
    # Check each directory as a potential package root, including unpacked copies.
    roots=[]
    for n,b in entries.items():
        if PurePosixPath(n).name not in IDENTITY_FILES: continue
        try: doc=json.loads(b)
        except (ValueError,UnicodeError): continue
        if not isinstance(doc,dict):continue
        identities=[str(v) for k,v in doc.items() if k in IDENTITY_KEYS and isinstance(v,str) and FAMILY.match(v)]
        if not identities:continue
        parent=PurePosixPath(n).parent
        if parent.name=='99_META': parent=parent.parent
        base=str(parent); prefix='' if base=='.' else base+'/'
        executable=any(f.startswith(prefix) and (f[len(prefix):].startswith(('src/','runtime/','tools/')) or f[len(prefix):] in ('START_HERE.js','START_HERE.md','00_READ_FIRST.md')) for f in entries)
        # Package manifests plus entrypoint/code, not a mere reference to a Runtime ID in a story pack.
        if executable:roots.append({'manifest':n,'identity':identities[0]})
    return roots

def inspect_payload(data, known_runtime_hashes=(), *, allowed_development_hashes=(), approved_resident_paths=None, max_depth=12):
    """Scan recursively, including ZIP bytes stored under arbitrary extensions.
    Development exceptions must be pre-authorized exact bytes, not a filename wildcard.
    Does not prove absence of deliberately obfuscated or unrecognized executable formats.
    """
    known=set(known_runtime_hashes); exceptions=set(allowed_development_hashes); residents=dict(approved_resident_paths or {}); hits=[]; permitted=[]; resident_verified=[]; budget=[512*1024*1024,100000]
    def visit(b,path,depth):
        require(depth<=max_depth,'ARCHIVE_DEPTH_LIMIT')
        digest=sha(b)
        if path in residents:
            require(digest==residents[path],'RESIDENT_SHA_MISMATCH:'+path)
            require(digest not in known,'MAIN_RUNTIME_IN_RESIDENT_LANE:'+path)
            resident_verified.append(path);return
        if digest in exceptions:
            permitted.append({'path':path,'sha256':digest});return
        if digest in known:
            hits.append({'path':path,'reason':'KNOWN_RUNTIME_BYTES','sha256':digest});return
        if not zipfile.is_zipfile(io.BytesIO(b)):
            require(not b.startswith(b'PK\x03\x04'),'INVALID_ZIP_BYTES:'+path)
            return
        entries=archive_entries(b,budget)
        for root in runtime_identity(entries):hits.append({'path':path+'::'+root['manifest'],'reason':'RUNTIME_IDENTITY','identity':root['identity']})
        for n,bb in entries.items():
            if bb.startswith(b'PK') or zipfile.is_zipfile(io.BytesIO(bb)):visit(bb,path+'::'+n,depth+1)
    visit(data,'PAYLOAD',0)
    return {'decision':'STOP' if hits else 'PASS_BOUNDARY_ONLY','runtime_hits':hits,'development_exceptions':permitted,'resident_verified':resident_verified}
