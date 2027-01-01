#!/usr/bin/env python3
"""DS90 optional resource sidecar. No core hook, network or authority grant."""
from __future__ import annotations
import argparse, copy, json
from pathlib import Path

RUNTIME_ID = "DS90"

def fallback(decision, **extra):
    return dict(decision=decision, runtimeBootAllowed=True,
                actualHostActionPerformed=False, externalWritePerformed=False,
                connectionVerified=False, authorityEffect="NONE",
                fallback="CONTINUE_WITH_PROJECT_MOUNT_AND_LOCAL_RUNTIME", **extra)

def prepare(keys, project_id, service, operation, payload=None, *, phase="work",
            available_host_capabilities=None):
    """Prepare generic requests. Paper RAM always uses ds90_paper_ram instead.
    v003 -> ephemeral v002 shared-only view; never rewrite the project key.
    """
    try:
        import optional_resource_bridge as bridge
    except ImportError:
        return fallback("OPTIONAL_RESOURCE_UNAVAILABLE", reason="BRIDGE_MODULE_MISSING")
    try:
        require=bridge._require
        require(phase in ("boot","work","visit"), "PHASE_INVALID")
        require(service in bridge.SERVICE_FIELDS, "UNKNOWN_SERVICE")
        op=str(operation).upper()
        if keys is None:
            return fallback("OPTIONAL_RESOURCE_NOT_CONFIGURED", service=service)
        require(isinstance(keys,dict) and set(keys)=={"schema_version","project_id","services"}, "KEY_DOCUMENT_SHAPE")
        require(keys["project_id"]==project_id, "PROJECT_ID_MISMATCH")
        bridge._reject_secrets(keys)
        view=copy.deepcopy(keys)
        services=view["services"]
        require(isinstance(services,dict) and set(services)==set(bridge.SERVICE_FIELDS), "SERVICE_SET_MISMATCH")
        paper=services["paper"]
        require(isinstance(paper,dict) and type(paper.get("enabled")) is bool, "PAPER_CONFIG_INVALID")
        if view["schema_version"]=="PROJECT_EXTERNAL_KEYS_v003":
            require(set(paper)=={"enabled","shared_document_id","runtime_documents"},"PAPER_CONFIG_INVALID")
            shared=paper["shared_document_id"]
            from ds90_paper_ram import resolve
            resolved=resolve(keys,project_id)
            require(resolved["status"]!="OPTIONAL_RESOURCE_CONFIG_REJECTED", "PAPER_CONFIG_REJECTED")
            services["paper"]={"enabled":paper["enabled"] and shared is not None,"document_id":shared}
            view["schema_version"]="PROJECT_EXTERNAL_KEYS_v002"
        else:
            require(view["schema_version"]==bridge.KEY_SCHEMA,"KEY_SCHEMA_MISMATCH")
        # The portable v002 validator requires a folder for its caller. Validate
        # the complete map first, using an actual registered ID if present.
        # A missing DS90 entry disables ONLY this service in the ephemeral view.
        drop=services["dropbox"]
        require(isinstance(drop,dict) and set(drop)=={"enabled","runtime_folders"} and type(drop["enabled"]) is bool,"DROPBOX_CONFIG_INVALID")
        folders=drop["runtime_folders"]
        require(isinstance(folders,dict), "DROPBOX_MAP_INVALID")
        require(drop["enabled"] or not folders,"DISABLED_DROPBOX_HAS_LOCATOR")
        if drop["enabled"] and folders:
            bridge.validate_project_keys(view,project_id,next(iter(folders)))
        elif drop["enabled"]:
            # Enabled for the project but not provisioned for any runtime.
            drop["enabled"]=False
        bridge.validate_project_keys({**view,"services":{**services,"dropbox":drop if RUNTIME_ID in folders else {"enabled":False,"runtime_folders":{}}}},project_id,RUNTIME_ID)
        if service=="dropbox" and drop["enabled"] and RUNTIME_ID not in folders:
            return fallback("OPTIONAL_RESOURCE_NOT_CONFIGURED",service=service,reason="DS90_FOLDER_NOT_REGISTERED")
        if service=="dropbox" and keys["services"]["dropbox"]["enabled"] and not folders:
            return fallback("OPTIONAL_RESOURCE_NOT_CONFIGURED",service=service,reason="DS90_FOLDER_NOT_REGISTERED")
        if RUNTIME_ID not in folders and drop["enabled"]:
            services["dropbox"]={"enabled":False,"runtime_folders":{}}
        # Generic Paper is only the shared communication surface. It must not
        # be used to provision or update a DS90 RAM document.
        if service=="paper" and op not in ("READ","UPDATE"):
            return fallback("OPTIONAL_RESOURCE_REQUEST_REJECTED",service=service,reason="PAPER_RAM_USES_DEDICATED_ADAPTER; SHARED_BULK_REWRITE_FORBIDDEN")
        if service=="paper" and op=="UPDATE" and phase!="work":
            return fallback("OPTIONAL_RESOURCE_REQUEST_REJECTED",service=service,reason="SHARED_PAPER_UPDATE_ONLY_DURING_WORK")
        if phase=="boot" and (service,op) in bridge.WRITE_OPS:
            return fallback("OPTIONAL_RESOURCE_REQUEST_REJECTED",service=service,reason="BOOT_READ_ONLY")
        if service=="paper" and keys["services"]["paper"]["enabled"] and not services["paper"]["enabled"]:
            return fallback("OPTIONAL_RESOURCE_NOT_CONFIGURED",service=service,reason="SHARED_PAPER_NOT_REGISTERED")
        request=bridge.build_host_request(view,service,op,payload,project_id,RUNTIME_ID,available_host_capabilities)
        if service=="paper" and op=="UPDATE" and request.get("decision")=="HOST_CONNECTOR_ACTION_REQUIRED":
            request["hostPreconditions"]=["ACTUAL_CURRENT_READ_AND_RECEIPTS_REQUIRED", "ONLY_EXPLICITLY_AUTHORIZED_COMMUNICATION_LINES", "PRESERVE_OTHER_LINES_AND_RAM_DOCUMENTS"]
        return request
    except (ValueError,TypeError,KeyError,AttributeError) as exc:
        return fallback("OPTIONAL_RESOURCE_REQUEST_REJECTED", reason=type(exc).__name__, service=service)

def from_mount(mount_dir, project_id, service, operation, payload=None, **options):
    path=Path(mount_dir)/"PROJECT_EXTERNAL_KEYS.json"
    try:
        keys=json.loads(path.read_text(encoding="utf-8")) if path.is_file() else None
    except (OSError,UnicodeError,ValueError):
        return fallback("OPTIONAL_RESOURCE_CONFIG_REJECTED",service=service)
    return prepare(keys,project_id,service,operation,payload,**options)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mount",required=True)
    parser.add_argument("--project-id",required=True)
    parser.add_argument("--service",required=True)
    parser.add_argument("--operation",required=True)
    parser.add_argument("--phase",choices=("boot","work","visit"),default="boot")
    parser.add_argument("--payload",type=Path)
    parser.add_argument("--capabilities",nargs="*")
    a=parser.parse_args()
    try:
        payload=json.loads(a.payload.read_text(encoding="utf-8")) if a.payload else None
        r=from_mount(a.mount,a.project_id,a.service,a.operation,payload,phase=a.phase,available_host_capabilities=a.capabilities)
    except (ValueError,OSError,UnicodeError):
        r=fallback("OPTIONAL_RESOURCE_REQUEST_REJECTED",reason="PAYLOAD_UNREADABLE")
    print(json.dumps(r,ensure_ascii=False,indent=2))
if __name__=="__main__": main()
