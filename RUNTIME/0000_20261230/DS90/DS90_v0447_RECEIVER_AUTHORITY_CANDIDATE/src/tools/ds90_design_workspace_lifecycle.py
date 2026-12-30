#!/usr/bin/env python3
"""Project-session design workspace carrier for the existing DS90 live-update and
PROJECT_SEARCH paths. No new search entrance, persistence backend, or PKDB writes.

A workspace is portable *session input*. It must be given back by a caller in
another process/chat. Hash checking detects accidental change, not authenticity
or host-global freshness. The existing v0426 event engine owns tag semantics.
"""
from __future__ import annotations
import copy
import hashlib
import json
import re
from ds90_design_live_state import (new_state, apply_changes, _validated_state, LiveStop)

SCHEMA='DS90_DESIGN_WORKSPACE_v001'
SHA=re.compile(r'^[0-9a-f]{64}$')


def _digest(stage):
    return hashlib.sha256(json.dumps(stage,ensure_ascii=False,sort_keys=True,
                    separators=(',',':')).encode('utf-8')).hexdigest()


def workspace_from_state(stage):
    """Create the exact v0428 JS-compatible envelope from a validated stage."""
    _validated_state(stage)
    cloned=copy.deepcopy(stage)
    return {'schema_version':SCHEMA,'project_key':cloned['project_key'],
            'stage_revision':cloned['revision'],'stage_sha256':_digest(cloned),
            'current_stage':cloned}


def validate_workspace(workspace, *, project_key=None, expected_revision=None,
                       expected_sha256=None):
    if not isinstance(workspace,dict) or workspace.get('schema_version')!=SCHEMA:
        raise LiveStop('WORKSPACE_SCHEMA_INVALID')
    stage=workspace.get('current_stage')
    if not isinstance(stage,dict):
        raise LiveStop('WORKSPACE_STAGE_MISSING')
    _validated_state(stage)
    if (workspace.get('project_key')!=stage['project_key'] or
        type(workspace.get('stage_revision')) is not int or
        workspace['stage_revision']!=stage['revision']):
        raise LiveStop('WORKSPACE_PROJECT_OR_REVISION_MISMATCH')
    value=workspace.get('stage_sha256')
    if not isinstance(value,str) or not SHA.fullmatch(value) or value!=_digest(stage):
        raise LiveStop('WORKSPACE_STAGE_DIGEST_MISMATCH')
    if project_key is not None and stage['project_key']!=project_key:
        raise LiveStop('WORKSPACE_PROJECT_MISMATCH')
    if expected_revision is not None and stage['revision']!=expected_revision:
        raise LiveStop('WORKSPACE_EXPECTED_REVISION_MISMATCH')
    if expected_sha256 is not None and value!=expected_sha256:
        raise LiveStop('WORKSPACE_EXPECTED_DIGEST_MISMATCH')
    return copy.deepcopy(stage)


def new_workspace(project_key):
    return workspace_from_state(new_state(project_key))


def advance_workspace(workspace, events, *, project_key=None):
    """All-or-nothing event update; output remains uncommitted design context."""
    stage=validate_workspace(workspace,project_key=project_key)
    next_stage,audits=apply_changes(stage,events)
    return workspace_from_state(next_stage),audits


def bind_workspace_context(external_context, workspace):
    """Prepare the existing PROJECT_SEARCH externalContext, not a new search op."""
    if not isinstance(external_context,dict) or external_context.get('present') is not True:
        raise LiveStop('WORKSPACE_MOUNT_CONTEXT_REQUIRED')
    project=external_context.get('projectKey')
    stage=validate_workspace(workspace,project_key=project)
    if 'designWorkspace' in external_context or 'designStageRevision' in external_context:
        raise LiveStop('WORKSPACE_AMBIGUOUS_CONTEXT')
    result=copy.deepcopy(external_context)
    result['designWorkspace']=workspace_from_state(stage)
    result['designStageRevision']=stage['revision']
    return result
