"""DS90: revision-aware, read-only reconciliation of verified design-pack indexes.

Internal step of DESIGN_PACK_INTAKE when a prior design pack is available.
Does not create new search entrypoints, decide canon, touch the PKDB, or commit.
"""
from __future__ import annotations

import hashlib
import json

SCHEMA = 'DS90_DESIGN_REVISION_DELTA_v001'


class RevisionStop(Exception):
    pass


def _index(result, layer):
    if layer == 'EPISODE':
        return {r['episode_id']: {'id': r['episode_id'],
                 'tags': r['search_terms'], 'source_sha256': r['card_sha256'],
                 'source_member': r['card_path_in_archive']} for r in result['items']}
    if layer == 'KNOWLEDGE':
        kb = result.get('design_knowledge_index')
        if kb is None:
            return {}
        return {r['item_id']: {'id': r['item_id'], 'tags': r['search_terms'],
                 'source_sha256': r['source_sha256'], 'source_member': r['source_member']}
                for r in kb['nodes']}
    if layer == 'USAGE':
        u = result.get('design_usage_index')
        if u is None:
            return {}
        return {r['item_id']: {'id': r['item_id'], 'tags': r['search_terms'],
                 'source_sha256': r['source_sha256'], 'source_member': r['source_member']}
                for r in u['search_units']}
    raise RevisionStop('REVISION_UNKNOWN_LAYER')


def compare_verified(previous, current):
    """Diff TWO results that already passed the complete design-pack intake.

    The caller must run inspect() on both archives. The result describes
    what SHOULD be reconciled, *not* any successful active-DB update.
    """
    if (previous.get('decision') != 'PASS_INTAKE_ONLY' or
        current.get('decision') != 'PASS_INTAKE_ONLY' or
        previous.get('db_mutated') is not False or current.get('db_mutated') is not False):
        raise RevisionStop('REVISION_UNVERIFIED_INTAKE')
    if previous.get('manifest_schema') != current.get('manifest_schema'):
        raise RevisionStop('REVISION_MANIFEST_SCHEMA_MISMATCH')
    # Same source archive is an idempotent no-op. A coincident episode ID in
    # unrelated projects does not prove identity: this check only prevents
    # obviously disjoint or renamed design identifiers from silent merge.
    old_ep = {r['episode_id']: r['item_id'] for r in previous['items']}
    new_ep = {r['episode_id']: r['item_id'] for r in current['items']}
    shared = set(old_ep) & set(new_ep)
    if not shared or any(old_ep[k] != new_ep[k] for k in shared):
        raise RevisionStop('REVISION_EPISODE_IDENTITY_UNPROVEN')
    for layer, field in [('KNOWLEDGE', 'design_knowledge_index'),
                         ('USAGE', 'design_usage_index')]:
        if previous.get(field) is not None and current.get(field) is None:
            raise RevisionStop('REVISION_INDEX_LAYER_DISAPPEARED:' + layer)
    old_u, new_u = previous.get('design_usage_index'), current.get('design_usage_index')
    if (old_u is not None and new_u is not None and
        old_u.get('materialization_state') == 'VERIFIED_IN_PACK' and
        new_u.get('materialization_state') != 'VERIFIED_IN_PACK'):
        raise RevisionStop('REVISION_USAGE_MATERIALIZATION_DOWNGRADE')

    changes = []
    counts = {layer: {'ADDED': 0, 'UPDATED': 0, 'RETIRED': 0, 'UNCHANGED': 0}
              for layer in ('EPISODE', 'KNOWLEDGE', 'USAGE')}
    for layer in counts:
        older, newer = _index(previous, layer), _index(current, layer)
        for key in sorted(set(older) | set(newer)):
            before, after = older.get(key), newer.get(key)
            before_tags = set(before['tags']) if before else set()
            after_tags = set(after['tags']) if after else set()
            if before is None:
                operation = 'ADDED'
            elif after is None:
                operation = 'RETIRED'
            elif (before_tags != after_tags or
                  before['source_sha256'] != after['source_sha256'] or
                  before['source_member'] != after['source_member']):
                operation = 'UPDATED'
            else:
                operation = 'UNCHANGED'
            counts[layer][operation] += 1
            if operation == 'UNCHANGED':
                continue
            changes.append({
                'layer': layer, 'item_id': key, 'operation': operation,
                'tags_to_add': sorted(after_tags - before_tags),
                'tags_to_deactivate': sorted(before_tags - after_tags),
                'previous_source_sha256': before['source_sha256'] if before else None,
                'current_source_sha256': after['source_sha256'] if after else None,
                'previous_source_member': before['source_member'] if before else None,
                'current_source_member': after['source_member'] if after else None,
                'source_changed': bool(before and after and (
                    before['source_sha256'] != after['source_sha256'] or
                    before['source_member'] != after['source_member'])),
                'db_write_executed': False,
                'requires_authorized_index_reconciliation': True,
            })
    changed = bool(changes)
    return {
        'schema_version': SCHEMA,
        'decision': 'PASS_CANDIDATE_DIFF_ONLY',
        'previous_archive_sha256': previous['source_archive_sha256'],
        'current_archive_sha256': current['source_archive_sha256'],
        'same_archive': previous['source_archive_sha256'] == current['source_archive_sha256'],
        'shared_episode_count': len(shared),
        'identity_boundary': 'PARTIAL_EPISODE_DESIGN_ID_MATCH_NOT_PROOF_OF_SAME_PROJECT',
        'counts': counts,
        'changes': changes,
        'change_count': len(changes),
        'pkdb_sync_state': 'PENDING_AUTHORIZED_RECONCILIATION' if changed else 'NO_INDEX_CHANGE',
        'source_provenance_verified_by_intake': True,
        'semantic_tag_correctness_verified': False,
        'active_db_snapshot_checked': False,
        'canonical_adoption_proved': False,
        'db_mutated': False, 'control_shelf_mutated': False,
        'automatic_commit': False,
    }
