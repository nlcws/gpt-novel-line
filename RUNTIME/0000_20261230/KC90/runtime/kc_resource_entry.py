"""KOUSEI KC-local optional external-resource entrypoint.

The normal Runtime core does not import this module. The portable bridge and
KOUSEI-only Paper RAM adapter are imported lazily only for explicit requests.
No connector call, external write, DB commit or adoption occurs here.
"""
from __future__ import annotations
import argparse, json, sys
from pathlib import Path
try:
    from .project_link import assess
except ImportError:
    from project_link import assess


def _base_result(decision, key_state, preflight, **extra):
    return {
        "decision": decision,
        "keyState": key_state,
        "projectPreflight": preflight,
        "runtimeBootAllowed": True,
        "actualHostActionPerformed": False,
        "dbCommitAllowed": False,
        **extra,
    }


def prepare(runtime_root, mount_dir, control_archive,
            service, operation, payload=None, first_boot=False,
            paper_read=None, thread_key=None, event_id=None,
            work_state=None, first_pair_completed=False,
            activation_evidence=None, available_host_capabilities=None):
    preflight = assess(runtime_root, mount_dir, control_archive)
    if preflight.get("status") != "STRUCTURAL_PASS_CANDIDATE_ONLY":
        return {
            "decision": "PROJECT_PREFLIGHT_STOP",
            "projectPreflight": preflight,
            "runtimeBootAllowed": False,
            "actualHostActionPerformed": False,
        }
    # Optional sidecar: import only on an explicit external-resource request.
    try:
        try:
            from .optional_resource_bridge import build_host_request, inspect_external_key_state
        except ImportError:
            from optional_resource_bridge import build_host_request, inspect_external_key_state
    except Exception:
        return _base_result("OPTIONAL_RESOURCE_UNAVAILABLE", None, preflight,
                            reason="OPTIONAL_BRIDGE_MODULE_MISSING")
    key_path = Path(mount_dir) / "PROJECT_EXTERNAL_KEYS.json"
    if not key_path.is_file():
        key_state = inspect_external_key_state(
            [], expected_project_id="KOUSEI_PROJECT",
            runtime_id="KOUSEI_KOUBOU", first_boot=first_boot)
        missing_decision = ("DISABLED_NO_FILE"
                            if key_state["state"] == "OPTIONAL_RESOURCE_NOT_CONFIGURED"
                            else key_state["state"])
        return _base_result(missing_decision, key_state, preflight)

    try:
        raw = key_path.read_bytes()
        key_state = inspect_external_key_state(
            [raw], expected_project_id="KOUSEI_PROJECT",
            runtime_id="KOUSEI_KOUBOU", first_boot=first_boot)
        if key_state["state"] not in ("CONFIGURED", "DISABLED_EXPLICIT"):
            return _base_result("OPTIONAL_RESOURCE_REJECTED", key_state, preflight)
        document = json.loads(raw.decode("utf-8"))

        if service == "paper" and operation.upper() == "RAM_UPDATE":
            try:
                try:
                    from .paper_external_ram import prepare_paper_ram_update
                except ImportError:
                    from paper_external_ram import prepare_paper_ram_update
            except Exception:
                return _base_result("OPTIONAL_RESOURCE_UNAVAILABLE", key_state, preflight,
                                    reason="KOUSEI_PAPER_RAM_ADAPTER_MISSING")
            paper_cfg = document["services"]["paper"]
            if paper_cfg.get("enabled") is not True:
                return _base_result("OPTIONAL_RESOURCE_DISABLED", key_state, preflight,
                                    service="paper")
            if not isinstance(paper_read, dict):
                return _base_result("PAPER_RAM_HOLD", key_state, preflight,
                                    reason="PAPER_READ_DOCUMENT_REQUIRED")
            if paper_read.get("docId") != paper_cfg.get("document_id"):
                return _base_result("PAPER_RAM_HOLD", key_state, preflight,
                                    reason="PAPER_DOCUMENT_ID_MISMATCH")
            if not isinstance(work_state, dict):
                return _base_result("PAPER_RAM_HOLD", key_state, preflight,
                                    reason="NORMAL_RAM_WORK_STATE_REQUIRED")
            transition = prepare_paper_ram_update(
                paper_read,
                thread_key,
                event_id,
                work_state,
                first_pair_completed=first_pair_completed,
                activation_evidence=activation_evidence,
            )
            if transition.get("state") != "UPDATE_PROPOSAL":
                return _base_result("PAPER_RAM_" + str(transition.get("state", "HOLD")),
                                    key_state, preflight, paperRamTransition=transition)

            paper_request = transition["paperRequest"]
            if paper_request.get("docRef") != paper_cfg.get("document_id"):
                return _base_result("PAPER_RAM_HOLD", key_state, preflight,
                                    reason="PAPER_REQUEST_LOCATOR_MISMATCH")
            authorization_request = build_host_request(
                document, "paper", "APPLY",
                {
                    "docRef": paper_request["docRef"],
                    "baseRevision": paper_request["baseRevision"],
                    "bodyMarkdown": paper_request["bodyMarkdown"],
                },
                expected_project_id="KOUSEI_PROJECT",
                runtime_id="KOUSEI_KOUBOU",
                available_host_capabilities=available_host_capabilities,
            )
            if authorization_request.get("decision") == "OPTIONAL_RESOURCE_UNAVAILABLE":
                return _base_result("OPTIONAL_RESOURCE_UNAVAILABLE", key_state, preflight,
                                    reason=authorization_request.get("reason"),
                                    hostAuthorizationRequest=authorization_request)
            if authorization_request.get("decision") != "HOST_CONNECTOR_ACTION_REQUIRED":
                return _base_result("PAPER_RAM_HOLD", key_state, preflight,
                                    reason="PAPER_HOST_ACTION_NOT_AVAILABLE",
                                    hostAuthorizationRequest=authorization_request)
            return _base_result(
                "HOST_CONNECTOR_ACTION_REQUIRED", key_state, preflight,
                resourceRequest=paper_request,
                hostAuthorizationRequest=authorization_request,
                paperRamTransition={
                    "state": transition["state"],
                    "thread_slot": transition["thread_slot"],
                    "activation_evidence_is_caller_attestation": transition["activation_evidence_is_caller_attestation"],
                    "count": transition["count"],
                    "limit": transition["limit"],
                    "remaining": transition["remaining"],
                },
                hostMustVerifyExplicitUserApproval=True,
                postWriteReadRequired=True,
                unknownOutcomeRetryRule="RE_READ_BEFORE_ANY_RETRY",
            )

        request = build_host_request(
            document, service, operation, payload or {},
            expected_project_id="KOUSEI_PROJECT",
            runtime_id="KOUSEI_KOUBOU",
            available_host_capabilities=available_host_capabilities,
        )
        return _base_result(request["decision"], key_state, preflight,
                            resourceRequest=request)
    except (OSError, ValueError, TypeError, json.JSONDecodeError) as exc:
        return _base_result("OPTIONAL_RESOURCE_REJECTED", key_state if "key_state" in locals() else None,
                            preflight, reason=str(exc))


def main(argv=None):
    ap=argparse.ArgumentParser()
    ap.add_argument("--runtime",type=Path,required=True)
    ap.add_argument("--mount-dir",type=Path,required=True)
    ap.add_argument("--control",required=True)
    ap.add_argument("--service",required=True,choices=["dropbox","paper","notion","slack"])
    ap.add_argument("--operation",required=True)
    ap.add_argument("--payload-json",default="{}")
    ap.add_argument("--first-boot",action="store_true")
    ap.add_argument("--paper-read-json",type=Path)
    ap.add_argument("--thread-key")
    ap.add_argument("--event-id")
    ap.add_argument("--work-state-json",type=Path)
    ap.add_argument("--first-pair-completed",action="store_true")
    ap.add_argument("--activation-evidence")
    ap.add_argument("--available-host-capabilities-json",
                    help="Optional JSON array supplied by the Host; omission means availability is unknown.")
    args=ap.parse_args(argv)
    try:
        payload=json.loads(args.payload_json)
        if not isinstance(payload,dict): raise ValueError("PAYLOAD_MUST_BE_OBJECT")
        paper_read = json.loads(args.paper_read_json.read_text(encoding="utf-8")) if args.paper_read_json else None
        work_state = json.loads(args.work_state_json.read_text(encoding="utf-8")) if args.work_state_json else None
        host_capabilities = (json.loads(args.available_host_capabilities_json)
                             if args.available_host_capabilities_json else None)
        if host_capabilities is not None and (
            not isinstance(host_capabilities, list) or
            not all(isinstance(x, str) for x in host_capabilities)
        ):
            raise ValueError("HOST_CAPABILITIES_MUST_BE_STRING_ARRAY")
        if paper_read is not None and not isinstance(paper_read,dict): raise ValueError("PAPER_READ_MUST_BE_OBJECT")
        if work_state is not None and not isinstance(work_state,dict): raise ValueError("WORK_STATE_MUST_BE_OBJECT")
        result=prepare(
            args.runtime,args.mount_dir,args.control,args.service,args.operation,payload,args.first_boot,
            paper_read,args.thread_key,args.event_id,work_state,
            args.first_pair_completed,args.activation_evidence,host_capabilities,
        )
        print(json.dumps(result,ensure_ascii=False,indent=2))
        return 0 if result["decision"] not in ("PROJECT_PREFLIGHT_STOP", "STOP") else 2
    except (OSError,ValueError,TypeError,json.JSONDecodeError) as exc:
        print(json.dumps({"decision":"STOP","reason":str(exc)},ensure_ascii=False))
        return 2

if __name__=="__main__":
    raise SystemExit(main())
