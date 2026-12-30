#!/usr/bin/env python3
"""Verify an ordinary DS90 design candidate ZIP and preserve its design-stage tags.

The design tag register (not downstream cards) is authoritative. Cards only prove
exact inheritance; this tool never assigns SOURCE roles, shelf locations, adoption,
or DB commit status. It produces a read-only candidate intake, not a tagLinkQueue.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import io
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import sys
import tempfile
import zipfile

from ds90_pkdb_handoff import valid_tag
from ds90_tag_facets import verify_design_facets
from ds90_design_knowledge import verify_knowledge
from ds90_design_usage import verify_design_usage
from ds90_design_revision_delta import compare_verified, RevisionStop

SCHEMA = 'DS90_DESIGN_PACK_INTAKE_v001'
MAX_FILES = 10000
MAX_FILE_BYTES = 20_000_000
MAX_TOTAL_BYTES = 100_000_000
TAG_HEADER = re.compile(r'^##\s*(?:.*タグ.*|(?:search\s+)?tags?)\s*$', re.IGNORECASE)
BACKTICK = re.compile(r'`([^`\n]+)`')

class IntakeStop(Exception):
    pass


def require(condition: bool, code: str):
    if not condition:
        raise IntakeStop(code)


def safe_name(value: str) -> bool:
    if not isinstance(value, str) or not value or '\\' in value or ':' in value or '\x00' in value:
        return False
    p = PurePosixPath(value)
    return (not p.is_absolute() and all(x not in {'.', '..', ''} for x in p.parts)
            and value == str(p))


def read_json(data: bytes, code: str) -> dict:
    try:
        obj = json.loads(data.decode('utf-8-sig'))
    except (UnicodeError, json.JSONDecodeError):
        raise IntakeStop(code)
    require(isinstance(obj, dict), code)
    return obj


def zip_content(archive: Path):
    require(archive.is_file() and not archive.is_symlink(), 'ARCHIVE_MISSING_OR_SYMLINK')
    files = {}
    try:
        with zipfile.ZipFile(archive, 'r') as z:
            infos = [x for x in z.infolist() if not x.is_dir()]
            require(0 < len(infos) <= MAX_FILES, 'ARCHIVE_ENTRY_COUNT_INVALID')
            total = 0
            for info in infos:
                name = info.filename
                require(safe_name(name), 'ARCHIVE_ENTRY_PATH_INVALID:'+name)
                require(name not in files, 'ARCHIVE_DUPLICATE_ENTRY:'+name)
                require((info.external_attr >> 16) & 0o170000 != 0o120000,
                        'ARCHIVE_ENTRY_SYMLINK:'+name)
                require(info.file_size <= MAX_FILE_BYTES, 'ARCHIVE_FILE_LIMIT:'+name)
                total += info.file_size
                require(total <= MAX_TOTAL_BYTES, 'ARCHIVE_TOTAL_LIMIT')
                data = z.read(info)
                require(len(data) == info.file_size, 'ARCHIVE_READ_SIZE_MISMATCH:'+name)
                files[name] = data
    except (zipfile.BadZipFile, OSError, RuntimeError) as exc:
        raise IntakeStop('ARCHIVE_READ_FAILURE:'+type(exc).__name__)
    return files


def verify_manifest(files: dict[str, bytes], manifest_name: str):
    require(manifest_name in files, 'MANIFEST_MISSING')
    manifest = read_json(files[manifest_name], 'MANIFEST_JSON_INVALID')
    entries = manifest.get('files')
    require(isinstance(entries, list) and entries, 'MANIFEST_FILES_INVALID')
    names = set()
    for i, entry in enumerate(entries):
        require(isinstance(entry, dict), 'MANIFEST_ENTRY_INVALID:'+str(i))
        name = entry.get('path')
        require(safe_name(name) and name != manifest_name, 'MANIFEST_PATH_INVALID:'+str(i))
        require(name not in names, 'MANIFEST_DUPLICATE_ENTRY:'+name)
        names.add(name)
        require(name in files, 'MANIFEST_SOURCE_MISSING:'+name)
        data = files[name]
        require(type(entry.get('bytes')) is int and entry['bytes'] == len(data),
                'MANIFEST_BYTES_MISMATCH:'+name)
        require(entry.get('sha256') == hashlib.sha256(data).hexdigest(),
                'MANIFEST_SHA_MISMATCH:'+name)
    require(set(files) == names | {manifest_name}, 'MANIFEST_COVERAGE_MISMATCH')
    ids = manifest.get('episode_ids')
    require(isinstance(ids, list) and ids and all(valid_tag(x) for x in ids)
            and len(ids) == len(set(ids)), 'MANIFEST_ITEM_IDS_INVALID')
    require(type(manifest.get('story_count')) is int and manifest['story_count'] == len(ids),
            'MANIFEST_ITEM_COUNT_MISMATCH')
    require(isinstance(manifest.get('status'), str) and manifest['status'].strip(),
            'MANIFEST_STATUS_MISSING')
    return manifest


def parse_register(raw: bytes, expected: list[str]):
    try:
        text = raw.decode('utf-8-sig')
    except UnicodeDecodeError:
        raise IntakeStop('REGISTER_NOT_UTF8')
    reader = csv.DictReader(io.StringIO(text, newline=''))
    header = reader.fieldnames or []
    require(len(header) == len(set(header)), 'REGISTER_DUPLICATE_COLUMNS')
    rows = list(reader)
    require(rows and all(isinstance(r, dict) and None not in r for r in rows), 'REGISTER_CSV_INVALID')
    for col in ['design_id', 'search_tags', 'db_state']:
        require(col in header, 'REGISTER_REQUIRED_COLUMN_MISSING:'+col)
    match_cols = [col for col in header if col not in ('design_id','search_tags','db_state')
                  and set(r.get(col) for r in rows) == set(expected)
                  and len(rows) == len(set(r.get(col) for r in rows))]
    require(len(match_cols) == 1, 'REGISTER_ID_COLUMN_NOT_UNIQUE')
    idcol = match_cols[0]
    result = {}
    design_ids = set()
    for row in rows:
        iid = row[idcol]; design_id = row['design_id']
        require(valid_tag(iid) and iid not in result, 'REGISTER_ITEM_ID_INVALID_OR_DUPLICATE')
        require(valid_tag(design_id) and design_id not in design_ids, 'REGISTER_DESIGN_ID_INVALID_OR_DUPLICATE:'+iid)
        design_ids.add(design_id)
        source = row['search_tags']
        tags = source.split('|')
        require(tags and all(valid_tag(x) for x in tags) and len(tags) == len(set(tags)),
                'REGISTER_TAGS_INVALID:'+iid)
        require(row['db_state'] == 'UNCOMMITTED_DESIGN_CANDIDATE',
                'REGISTER_NON_CANDIDATE_STATE:'+iid)
        result[iid] = {'design_id': design_id, 'tags': tags, 'db_state': row['db_state']}
    require(set(result) == set(expected), 'REGISTER_ITEM_COVERAGE_MISMATCH')
    return result, idcol


def card_tags(raw: bytes, item_id: str, *, allow_omission: bool = False):
    try:
        text = raw.decode('utf-8-sig')
    except UnicodeDecodeError:
        raise IntakeStop('CARD_NOT_UTF8:'+item_id)
    lines = text.splitlines()
    heads = [i for i, l in enumerate(lines) if TAG_HEADER.match(l.strip())]
    if allow_omission and not heads:
        return []
    require(len(heads) == 1, 'CARD_TAG_HEADING_MISSING_OR_AMBIGUOUS:'+item_id)
    start = heads[0] + 1
    end = next((i for i in range(start,len(lines)) if lines[i].startswith('## ')),len(lines))
    field = '\n'.join(lines[start:end]).strip()
    require(field, 'CARD_TAGS_EMPTY:'+item_id)
    tags = BACKTICK.findall(field)
    remainder = BACKTICK.sub('', field)
    # Supported card tag surface is comma-delimited code spans, with optional final dot.
    require(bool(tags) and bool(re.fullmatch(r'[\s,.、。]*',remainder)),
            'CARD_TAG_FORMAT_UNSUPPORTED:'+item_id)
    require(all(valid_tag(x) for x in tags) and len(set(tags)) == len(tags),
            'CARD_TAGS_INVALID:'+item_id)
    return tags


def inspect(archive: Path, manifest_file='99_MANIFEST.json', register_file='04_DESIGN_TAG_REGISTER.csv', *, previous_archive=None):
    files = zip_content(archive)
    manifest = verify_manifest(files, manifest_file)
    require(register_file in files, 'TAG_REGISTER_MISSING')
    ids = manifest['episode_ids']
    registered, id_column = parse_register(files[register_file], ids)
    cards = [name for name in files if name.lower().endswith('.md') and '/'.join(name.split('/')[:-1]) == '01_STORY_CARDS']
    def knowledge_stop(code):
        raise IntakeStop(code)
    knowledge_index = verify_knowledge(files, valid_tag, safe_name, knowledge_stop)
    usage_index = verify_design_usage(files, knowledge_index, ids, valid_tag, safe_name, knowledge_stop)
    items=[]
    for iid in ids:
        matches = [path for path in cards if Path(path).name.startswith(iid+'_')]
        require(len(matches) == 1, 'CARD_PATH_MISSING_OR_AMBIGUOUS:'+iid)
        name = matches[0]
        inherited = card_tags(files[name], iid, allow_omission=knowledge_index is not None)
        if knowledge_index is None:
            require(registered[iid]['tags'] == inherited, 'CARD_TAG_INHERITANCE_MISMATCH:'+iid)
        else:
            require(set(inherited).issubset(registered[iid]['tags']), 'CARD_TAG_NOT_IN_DESIGN:'+iid)
        items.append({
            'item_id': registered[iid]['design_id'], 'episode_id': iid,
            'card_path_in_archive': name,
            'card_sha256': hashlib.sha256(files[name]).hexdigest(),
            'search_terms': list(registered[iid]['tags']),
            'design_tag_source': register_file,
            'card_tags_verified_against_register': True,
            'card_tag_policy': 'SUBSET_ALLOWED' if knowledge_index is not None else 'EXACT_LEGACY',
            'db_record_status': 'NOT_COMMITTED',
            'source_locator': None, 'source_role': None,
            'missing_for_authorized_transfer': ['DESIGN_APPROVAL', 'SOURCE_LOCATOR', 'SOURCE_ROLE']
        })
    require(len(cards)==len(items), 'UNREGISTERED_STORY_CARD_PRESENT')
    def facet_stop(code):
        raise IntakeStop(code)
    facet_audit = verify_design_facets(files, registered, ids,
        {x['episode_id']: x['card_path_in_archive'] for x in items},
        valid_tag, safe_name, facet_stop)
    result = {
        'schema_version':SCHEMA,
        'decision':'PASS_INTAKE_ONLY',
        'transfer_decision':'NOT_READY',
        'source_archive_name':archive.name,
        'source_archive_sha256':hashlib.sha256(archive.read_bytes()).hexdigest(),
        'manifest_file':manifest_file,
        'manifest_schema':manifest.get('schema'),
        'manifest_status':manifest['status'],
        'tag_register_file':register_file,
        'register_item_id_column':id_column,
        'tag_authority':'DESIGN_TAG_REGISTER_ONLY',
        'db_mutated':False,
        'items':items,
        'item_count':len(items),
        'tag_total':sum(len(x['search_terms']) for x in items),
        'facet_audit':facet_audit,
        'design_knowledge_index':knowledge_index,
        'design_usage_index':usage_index,
        'blockers': ['DESIGN_APPROVAL_NOT_ESTABLISHED', 'SOURCE_LOCATOR_UNDECLARED', 'SOURCE_ROLE_UNDECLARED'],
        'never_emit_tag_link_queue_from_unapproved_pack':True
    }
    if previous_archive is not None:
        # Compare two independently verified packs inside this same intake call.
        # Never use file-name similarity or an old source hash as DB COMMIT evidence.
        try:
            previous = inspect(Path(previous_archive), manifest_file, register_file)
            result['revision_delta'] = compare_verified(previous, result)
        except RevisionStop as exc:
            raise IntakeStop(str(exc)) from exc
    return result


def atomic_write_new_dir(folder: Path, result: dict):
    require(not folder.exists() and folder.parent.is_dir() and not folder.is_symlink(),
            'OUTPUT_DESTINATION_INVALID')
    temp=Path(tempfile.mkdtemp(prefix='.ds90-intake-',dir=folder.parent))
    try:
        (temp/'DESIGN_PACK_INTAKE.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
        (temp/'README.md').write_text(
            '# DS90 design-pack intake (candidate only)\n\n'
            f"- Source: `{result['source_archive_name']}`\n"
            f"- Verified items: {result['item_count']}, tag mentions: {result['tag_total']}\n"
            '- Design register is the authority; cards are byte-checked and compared, not used to invent tags.\n'
            '- No SOURCE locator / role, no adoption or PKDB commit. This is NOT a `tagLinkQueue`.\n'
            '- At transfer, determine final shelf SOURCE links and roles from explicit decisions;\n'
            '  then run the existing v0414 tagLinkQueue / PKDB handoff gate.\n',encoding='utf8')
        temp.rename(folder)
    finally:
        if temp.exists():shutil.rmtree(temp)


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--archive',required=True,type=Path)
    parser.add_argument('--previous-archive',type=Path,help='optional prior design pack; reconciled inside the same intake run')
    parser.add_argument('--out-dir',required=True,type=Path)
    parser.add_argument('--manifest-file',default='99_MANIFEST.json')
    parser.add_argument('--register-file',default='04_DESIGN_TAG_REGISTER.csv')
    args=parser.parse_args()
    try:
        require(safe_name(args.manifest_file) and safe_name(args.register_file), 'INPUT_MEMBER_PATH_INVALID')
        result=inspect(args.archive,args.manifest_file,args.register_file,previous_archive=args.previous_archive)
        atomic_write_new_dir(args.out_dir,result)
        print(json.dumps({'decision':result['decision'],'item_count':result['item_count'],
                          'tag_total':result['tag_total'],'transfer_decision':result['transfer_decision'],
                          'output_dir':str(args.out_dir),'db_mutated':False},ensure_ascii=False))
        return 0
    except (IntakeStop, OSError, ValueError) as exc:
        print(json.dumps({'decision':'STOP','reason':str(exc),'db_mutated':False},ensure_ascii=False),file=sys.stderr)
        return 2

if __name__=='__main__':
    raise SystemExit(main())
