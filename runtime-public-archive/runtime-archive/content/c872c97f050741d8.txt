#!/usr/bin/env python3
"""Model-directed manufacture audit gate, backed by independent mechanical probes.

This is NOT an independent model, security sandbox, or semantic-certification
engine. It reads a separate audit policy, checks prior PASS claims against
bytes, and demands falsification before a candidate can progress to review.
"""
from __future__ import annotations
import hashlib
import json
import tempfile
import zipfile
from pathlib import Path

from robustness import independent_audit, package_manifest_candidates
from forge import forge_build, forge_verify

DEFAULT_POLICY=Path(__file__).resolve().parents[1]/'integrations/ROBUSTNESS_AUDIT_RUNTIME_v002_MINIMAL.zip'


def _hash(p:Path)->str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def _tamper_canary(target:Path, destination:Path)->dict:
    """Create a temporary, untrusted modified copy; never alter the input."""
    with zipfile.ZipFile(target) as source:
        manifest_names=package_manifest_candidates(source)
        if len(manifest_names)!=1:
            return {'result':'UNVERIFIED','reason':'NO_UNIQUE_MANIFEST_FOR_CANARY'}
        name=manifest_names[0]
        data=json.loads(source.read(name))
        entries=data.get('files',[])
        if not isinstance(entries,list):
            return {'result':'AUDIT_FAILURE','reason':'MALFORMED_MANIFEST'}
        prefix=(name.rsplit('/',1)[0]+'/' if '/' in name else '')
        files={i.filename for i in source.infolist() if not i.is_dir()}
        chosen=next((prefix+e['path'] for e in entries if isinstance(e,dict)
                    and isinstance(e.get('path'),str) and prefix+e['path'] in files),None)
        if not chosen:return {'result':'UNVERIFIED','reason':'NO_MANIFEST_TRACKED_PAYLOAD'}
        with zipfile.ZipFile(destination,'w',compression=zipfile.ZIP_DEFLATED) as output:
            for i in source.infolist():
                b=source.read(i.filename)
                if i.filename==chosen:
                    b=b+b'\nAUDIT_CANARY_UNAUTHORIZED_CHANGE\n'
                output.writestr(i,b)
    return {'result':'GENERATED','modified_member':chosen}


def _implementation_gate(target:Path)->dict:
    """Inspect declared implementation state, never infer behavior from tests."""
    try:
        with zipfile.ZipFile(target) as z:
            names=z.namelist()
            config=[n for n in names if n=='CONFIG.json' or n.endswith('/CONFIG.json')]
            if len(config)!=1:
                # A shipped Runtime package is not a forge-generated skeleton and
                # therefore has no CONFIG.json operation map. Classify it by its
                # own identity, but keep semantic/domain/Host evidence UNVERIFIED.
                identity=[n for n in names if n=='RUNTIME_IDENTITY.json']
                if len(config)==0 and len(identity)==1:
                    runtime_identity=json.loads(z.read(identity[0]))
                    if (runtime_identity.get('schema')=='KOSEI_RUNTIME_IDENTITY_V001'
                            and runtime_identity.get('runtime_id')
                            and runtime_identity.get('version')):
                        return {
                            'result':'UNVERIFIED',
                            'reason':'RUNTIME_PACKAGE_DOMAIN_AND_HOST_EVIDENCE_REMAINS_SEPARATE',
                            'runtimeId':runtime_identity['runtime_id'],
                            'releaseVersion':runtime_identity['version'],
                        }
                return {'result':'UNVERIFIED','reason':'NO_UNIQUE_DECLARED_IMPLEMENTATION_STATE'}
            data=json.loads(z.read(config[0]))
            operations=data.get('operations')
            if not isinstance(operations,dict):
                return {'result':'UNVERIFIED','reason':'NO_DECLARED_OPERATION_STATES'}
            remaining=[k for k,v in operations.items() if v=='NOT_IMPLEMENTED']
            if remaining:
                return {'result':'HOLD','reason':'HOLD_IMPLEMENTATION_REQUIRED',
                        'unimplemented_operations':sorted(remaining)}
            return {'result':'UNVERIFIED','reason':'DECLARED_IMPLEMENTED_NOT_INDEPENDENTLY_PROVEN'}
    except (ValueError,OSError,zipfile.BadZipFile,KeyError,TypeError) as e:
        return {'result':'AUDIT_FAILURE','reason':'IMPLEMENTATION_STATE_UNREADABLE:'+str(e)}


def audit_candidate(target:Path, audit_policy:Path=DEFAULT_POLICY, prior_claim:dict|None=None)->dict:
    """Reproduce structure from bytes; intentionally corrupt a copy as a control.

    Never executes code inside an untrusted target. The policy ZIP is preserved.
    """
    if not target.is_file():
        return {'status':'HOLD','release_gate':'BLOCKED','issues':['TARGET_MISSING'],
                'unverified':['target was not available for audit']}
    before=_hash(target)
    independent=independent_audit(target,audit_policy)
    assessment={'schema':'KOSEI_BEAN_MANUFACTURING_AUDIT_V001',
                'target':str(target.resolve()),'target_sha256':before,
                'policy_original_sha256':independent.get('audit_policy',{}).get('source_sha256'),
                'policy_integrity_issues':independent.get('audit_policy',{}).get('issues',[]),
                'prior_claim':prior_claim or {'status':'NOT_PROVIDED'},
                'reproduction':independent,
                'canary':{'result':'NOT_RUN'},
                'implementation':{'result':'UNVERIFIED'},
                'trust_boundary':'Independent Python mechanical gate using same Host, not independent model reasoning',
                'unverified':['domain requirements','independent semantic review',
                              'live Host execution','external authority and formal adoption'],
                'release_gate':'BLOCKED'}
    if independent.get('structural_status')!='PASS':
        assessment['status']='FAIL' if independent.get('structural_status')=='FAIL' else 'HOLD'
        assessment['issues']=['SOURCE_STRUCTURE_OR_POLICY_UNVERIFIED']
        return assessment
    if 'MANIFEST_CONTENT_HASHES_PASS' not in independent.get('reproduced_claims',[]):
        assessment.update(status='HOLD',issues=['MANIFEST_VERIFICATION_NOT_REPRODUCED'])
        return assessment
    if prior_claim is not None:
        if prior_claim.get('status') not in ('STRUCTURAL_PASS','BUILT_CANDIDATE_ONLY'):
            assessment.update(status='HOLD',issues=['PRIOR_PASS_CLAIM_INVALID'])
            return assessment
        if prior_claim.get('sha256') not in (None,before):
            assessment.update(status='FAIL',issues=['PRIOR_PASS_TARGET_BYTES_DIFFER'])
            return assessment
    try:
        with tempfile.TemporaryDirectory(prefix='kousei_bean_canary_') as d:
            mutated=Path(d)/'mutated.zip'
            probe=_tamper_canary(target,mutated)
            if probe['result']=='GENERATED':
                detection=independent_audit(mutated,audit_policy)
                hit=(detection.get('structural_status')=='FAIL' and any(
                    x.startswith('MANIFEST_HASH_MISMATCH:') for x in detection.get('new_findings',[])))
                assessment['canary']={'result':'DETECTED' if hit else 'MISSED',
                                     'mutated_member':probe['modified_member'],
                                     'evidence':detection.get('new_findings',[]),
                                     'probe_scope':'inconsistent member bytes without matching manifest update'}
            else:
                assessment['canary']=probe
    except (OSError,ValueError,KeyError,TypeError,zipfile.BadZipFile) as e:
        assessment['canary']={'result':'AUDIT_FAILURE','reason':str(e)}
    if _hash(target)!=before:
        assessment.update(status='FAIL',issues=['TARGET_CHANGED_DURING_AUDIT'])
        return assessment
    if assessment['canary']['result']!='DETECTED':
        assessment.update(status='HOLD',issues=['AUDIT_CANARY_NOT_DETECTED'])
        return assessment
    assessment['implementation']=_implementation_gate(target)
    if assessment['implementation']['result'] in ('HOLD','AUDIT_FAILURE'):
        assessment.update(status='HOLD',issues=[assessment['implementation']['reason']])
    else:
        assessment.update(status='UNVERIFIED',issues=['DOMAIN_AND_HOST_EVIDENCE_REQUIRED'])
    assessment['reproduced_claims']=['PACKAGE_MANIFEST_AND_MEMBER_HASHES','NEGATIVE_CONTROL_TAMPER_REJECTED']
    return assessment


def manufacture_candidate(spec:Path, dest:Path,audit_policy:Path=DEFAULT_POLICY)->dict:
    """Forge is only the first step; release remains blocked without audit proof."""
    built=forge_build(spec,dest)
    if built.get('status')!='BUILT_CANDIDATE_ONLY':return built
    target=Path(built['artifact'])
    prior_claim={'status':built.get('verification',{}).get('status'),'sha256':built['sha256']}
    audit=audit_candidate(target,audit_policy,prior_claim=prior_claim)
    report=dest/'INDEPENDENT_AUDIT_REPORT.json'
    report.write_text(json.dumps(audit,ensure_ascii=False,indent=2,sort_keys=True)+'\n',encoding='utf8')
    return {'status':'BUILT_AUDITED_CANDIDATE_HOLD' if audit.get('status') in ('HOLD','UNVERIFIED')
            else 'STOP','artifact':built['artifact'],'sha256':built['sha256'],
            'audit_report':str(report.resolve()),'audit_status':audit.get('status'),
            'audit_release_gate':audit['release_gate'],
            'next_required':'model/domain implementation and independent acceptance review; Host E2E',
            'note':'forge only creates a skeleton; neither audit nor package PASS grants adoption'}
