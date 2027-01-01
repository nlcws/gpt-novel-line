"""Compatibility-only legacy adapter.

The active KOUSEI route is `kc_resource_entry.py` plus the portable
`optional_resource_bridge.py`. This module is retained for regression
coverage; the normal Runtime Core does not import it.
"""
from __future__ import annotations

import hashlib
import json
import re
from typing import Callable, Mapping, Any

PROJECT_ID = "KOUSEI_PROJECT"
RUNTIME_ID = "KOUSEI_KOUBOU"
KEY_SCHEMA = "PROJECT_EXTERNAL_KEYS_v002"

_SERVICE_FIELDS = {
    "dropbox": "runtime_folders",
    "paper": "document_id",
    "notion": "page_id",
    "slack": "channel_id",
}
_HOST_CAPABILITIES = {
    ("dropbox", "LIST_FOLDER"): "dropbox.list_folder",
    ("dropbox", "SEARCH"): "dropbox.search",
    ("dropbox", "FETCH"): "dropbox.fetch",
    ("dropbox", "METADATA"): "dropbox.get_file_metadata",
    ("dropbox", "UPLOAD"): "dropbox.upload_file",
    ("paper", "READ"): "paper.read_document",
    ("paper", "UPDATE"): "paper.edit_content",
    ("paper", "APPLY"): "paper.apply_markdown",
    ("notion", "READ"): "notion.fetch",
    ("notion", "CREATE"): "notion.create_pages",
    ("notion", "UPDATE"): "notion.update_page",
    ("notion", "COMMENT"): "notion.create_comment",
    ("slack", "READ"): "slack.read_channel",
    ("slack", "DRAFT"): "slack.send_message_draft",
    ("slack", "SEND"): "slack.send_message",
}
_WRITE_OPS = {
    ("dropbox", "UPLOAD"),
    ("paper", "UPDATE"), ("paper", "APPLY"),
    ("notion", "CREATE"), ("notion", "UPDATE"), ("notion", "COMMENT"),
    ("slack", "DRAFT"), ("slack", "SEND"),
}
_CREDENTIAL_PATTERN = re.compile(
    r"(?i)(access_token|refresh_token|api[_-]?key|password|authorization|"
    r"bearer\s|[?&#](?:token|key|sig)=)"
)

class ResourceError(ValueError):
    pass

def _require(condition: bool, code: str) -> None:
    if not condition:
        raise ResourceError(code)

def _no_secret_keys(value: Any) -> None:
    if isinstance(value, dict):
        for key, child in value.items():
            _require(not re.search(r"(?i)(token|secret|password|credential|api[_-]?key)", str(key)),
                     "CREDENTIAL_FIELD_FORBIDDEN")
            _no_secret_keys(child)
    elif isinstance(value, list):
        for child in value:
            _no_secret_keys(child)

def validate_keys(document: Mapping[str, Any], project_id: str = PROJECT_ID,
                  runtime_id: str = RUNTIME_ID) -> dict:
    _require(isinstance(document, dict), "KEY_DOCUMENT_INVALID")
    _require(set(document) == {"schema_version", "project_id", "services"},
             "KEY_DOCUMENT_SHAPE")
    _require(document.get("schema_version") == KEY_SCHEMA, "KEY_SCHEMA_MISMATCH")
    _require(project_id == PROJECT_ID and document.get("project_id") == project_id,
             "PROJECT_ID_MISMATCH")
    services = document.get("services")
    _require(isinstance(services, dict) and set(services) == set(_SERVICE_FIELDS),
             "SERVICE_SET_MISMATCH")
    for service, locator_field in _SERVICE_FIELDS.items():
        row = services[service]
        _require(isinstance(row, dict), "SERVICE_ROW_INVALID:" + service)
        if service == "dropbox":
            _require(set(row) == {"enabled", "runtime_folders"}, "SERVICE_FIELDS:" + service)
            _require(type(row["enabled"]) is bool, "SERVICE_ENABLED_INVALID:" + service)
            folders = row["runtime_folders"]
            _require(isinstance(folders, dict), "SERVICE_LOCATOR_INVALID:" + service)
            _require(all(k in {"DS90", "BL90", "IM80", "PW90", "NW22", "TS90", "KOUSEI_KOUBOU"}
                         for k in folders), "DROPBOX_RUNTIME_ID_INVALID")
            if row["enabled"]:
                _require(runtime_id in folders, "DROPBOX_RUNTIME_LOCATOR_MISSING")
                _require(bool(folders) and all(isinstance(v, str) and v.strip() for v in folders.values()),
                         "DROPBOX_RUNTIME_LOCATOR_INVALID")
            else:
                _require(not folders, "DISABLED_SERVICE_HAS_LOCATOR:" + service)
            for locator in folders.values():
                _require(not _CREDENTIAL_PATTERN.search(locator), "CREDENTIAL_LIKE_LOCATOR:" + service)
        else:
            _require(set(row) == {"enabled", locator_field}, "SERVICE_FIELDS:" + service)
            _require(type(row["enabled"]) is bool, "SERVICE_ENABLED_INVALID:" + service)
            locator = row[locator_field]
            if row["enabled"]:
                _require(isinstance(locator, str) and bool(locator.strip()) and len(locator) <= 1024,
                         "SERVICE_LOCATOR_INVALID:" + service)
                _require(not _CREDENTIAL_PATTERN.search(locator), "CREDENTIAL_LIKE_LOCATOR:" + service)
            else:
                _require(locator is None, "DISABLED_SERVICE_HAS_LOCATOR:" + service)
    _no_secret_keys(document)
    return document

def _locator(document: dict, service: str, runtime_id: str) -> str:
    row = document["services"][service]
    if service == "dropbox":
        return row["runtime_folders"][runtime_id]
    return row[_SERVICE_FIELDS[service]]

def _validate_project_dropbox_path(locator: str, candidate: Any, *, allow_root: bool) -> str:
    """Return a KOUSEI-scoped Dropbox path or reject traversal/out-of-scope paths."""
    _require(isinstance(candidate, str) and candidate.strip(), "DROPBOX_PATH_REQUIRED")
    _require(candidate == candidate.strip(), "DROPBOX_PATH_WHITESPACE_INVALID")
    _require("\\" not in candidate and not any(ord(ch) < 32 or ord(ch) == 127 for ch in candidate),
             "DROPBOX_PATH_CONTROL_OR_SEPARATOR_INVALID")
    _require("?" not in candidate and "#" not in candidate, "DROPBOX_PATH_QUERY_FRAGMENT_INVALID")
    root = locator.rstrip("/")
    if candidate == root:
        _require(allow_root, "DROPBOX_PROJECT_ROOT_NOT_FILE")
        return candidate
    prefix = root + "/"
    _require(candidate.startswith(prefix), "DROPBOX_PATH_OUTSIDE_PROJECT_FOLDER")
    relative = candidate[len(prefix):]
    parts = relative.split("/")
    _require(bool(relative) and all(part not in ("", ".", "..") for part in parts),
             "DROPBOX_PATH_TRAVERSAL_INVALID")
    _require(not re.search(r"(?i)%2e|%2f|%5c", relative), "DROPBOX_PATH_ENCODED_SEPARATOR_INVALID")
    return candidate

def _validate_slack_thread_ts(value: Any) -> None:
    _require(isinstance(value, str) and re.fullmatch(r"\d{10}\.\d{6}", value),
             "SLACK_THREAD_TS_INVALID")

def build_host_request(document: Mapping[str, Any], service: str, operation: str,
                       payload: Mapping[str, Any] | None = None,
                       project_id: str = PROJECT_ID,
                       runtime_id: str = RUNTIME_ID) -> dict:
    """Prepare an exact host-tool request, scoped to this KOUSEI Project.

    This function never invokes a connector. External mutations remain Host
    actions and require explicit user approval outside the Runtime.
    """
    keys = validate_keys(document, project_id, runtime_id)
    _require(service in _SERVICE_FIELDS, "UNKNOWN_SERVICE")
    op = operation.upper()
    capability = _HOST_CAPABILITIES.get((service, op))
    _require(capability is not None, "UNSUPPORTED_OPERATION")
    row = keys["services"][service]
    if not row["enabled"]:
        return {
            "decision": "OPTIONAL_RESOURCE_DISABLED",
            "runtimeBootAllowed": True,
            "actualHostActionPerformed": False,
            "service": service,
        }
    body = dict(payload or {})
    _require(isinstance(body, dict), "PAYLOAD_INVALID")
    _no_secret_keys(body)
    locator = _locator(keys, service, runtime_id)
    host_injected_arguments = []
    host_preconditions = []
    caller_attestation = None

    if service == "dropbox":
        if op == "LIST_FOLDER":
            allowed = {"path", "recursive", "max_results", "object_types"}
            _require(set(body) <= allowed, "DROPBOX_LIST_FIELDS_INVALID")
            body["path"] = _validate_project_dropbox_path(
                locator, body.get("path", locator), allow_root=True)
            if "recursive" in body:
                _require(type(body["recursive"]) is bool, "DROPBOX_RECURSIVE_INVALID")
            if "max_results" in body:
                _require(type(body["max_results"]) is int and 1 <= body["max_results"] <= 600,
                         "DROPBOX_MAX_RESULTS_INVALID")
            if "object_types" in body:
                _require(isinstance(body["object_types"], list) and
                         all(x in ("file", "folder") for x in body["object_types"]),
                         "DROPBOX_OBJECT_TYPES_INVALID")
        elif op == "SEARCH":
            allowed = {"query", "path", "max_results", "search_mode", "filename_only",
                       "include_folders", "file_extensions", "file_categories",
                       "order_by", "order_direction"}
            _require(set(body) <= allowed, "DROPBOX_SEARCH_FIELDS_INVALID")
            _require(isinstance(body.get("query"), str) and body["query"].strip(),
                     "DROPBOX_SEARCH_QUERY_REQUIRED")
            body["path"] = _validate_project_dropbox_path(
                locator, body.get("path", locator), allow_root=True)
            if "max_results" in body:
                _require(type(body["max_results"]) is int and 1 <= body["max_results"] <= 1000,
                         "DROPBOX_MAX_RESULTS_INVALID")
            if "search_mode" in body:
                _require(body["search_mode"] in ("title_only",), "DROPBOX_SEARCH_MODE_INVALID")
            for flag in ("filename_only", "include_folders"):
                if flag in body:
                    _require(type(body[flag]) is bool, "DROPBOX_SEARCH_FLAG_INVALID")
        elif op in ("FETCH", "METADATA"):
            allowed = {"filePath"}
            _require(set(body) <= allowed, "DROPBOX_FILE_FIELDS_INVALID")
            file_path = _validate_project_dropbox_path(
                locator, body.get("filePath"), allow_root=False)
            if op == "FETCH":
                body = {"id": file_path}
            else:
                body = {"path_or_file_id": file_path}
        elif op == "UPLOAD":
            allowed = {"destinationPath"}
            _require(set(body) <= allowed, "DROPBOX_UPLOAD_FIELDS_INVALID")
            destination = _validate_project_dropbox_path(
                locator, body.get("destinationPath"), allow_root=False)
            body = {"destination_path": destination}
            # Dropbox's upload_file source_file is injected by the Host from the
            # explicitly selected ChatGPT conversation file; it is not Runtime data.
            host_injected_arguments = ["source_file"]
            host_preconditions = [
                "DESTINATION_PARENT_MUST_EXIST",
                "SOURCE_FILE_MUST_BE_EXPLICITLY_SELECTED_IN_CONVERSATION",
            ]
        else:
            raise ResourceError("UNSUPPORTED_OPERATION")

    elif service == "slack":
        _require("channel_id" not in body, "SLACK_CHANNEL_OVERRIDE_FORBIDDEN")
        body["channel_id"] = locator
        if op == "READ":
            allowed = {"channel_id", "limit", "cursor", "latest", "oldest", "response_format"}
            _require(set(body) <= allowed, "SLACK_READ_FIELDS_INVALID")
            if "limit" in body:
                _require(type(body["limit"]) is int and 1 <= body["limit"] <= 100,
                         "SLACK_READ_LIMIT_INVALID")
            if "response_format" in body:
                _require(body["response_format"] in ("concise", "detailed"),
                         "SLACK_RESPONSE_FORMAT_INVALID")
            for key in ("latest", "oldest"):
                if key in body:
                    _require(isinstance(body[key], str) and re.fullmatch(r"\d+(?:\.\d+)?", body[key]),
                             "SLACK_TIME_BOUND_INVALID")
        elif op == "DRAFT":
            allowed = {"channel_id", "message", "thread_ts", "file_ids"}
            _require(set(body) <= allowed, "SLACK_DRAFT_FIELDS_INVALID")
            _require(isinstance(body.get("message"), str) and 0 < len(body["message"]) <= 5000,
                     "SLACK_MESSAGE_INVALID")
            if "thread_ts" in body:
                _validate_slack_thread_ts(body["thread_ts"])
            if "file_ids" in body:
                _require(isinstance(body["file_ids"], list) and len(body["file_ids"]) <= 10 and
                         all(isinstance(x, str) and x for x in body["file_ids"]),
                         "SLACK_FILE_IDS_INVALID")
        elif op == "SEND":
            allowed = {"channel_id", "message", "thread_ts", "reply_broadcast",
                       "unfurl_app_links", "messageReviewed"}
            _require(set(body) <= allowed, "SLACK_SEND_FIELDS_INVALID")
            _require(isinstance(body.get("message"), str) and 0 < len(body["message"]) <= 5000,
                     "SLACK_MESSAGE_INVALID")
            _require(body.get("messageReviewed") is True, "SLACK_MESSAGE_NOT_REVIEWED")
            if "thread_ts" in body:
                _validate_slack_thread_ts(body["thread_ts"])
            for flag in ("reply_broadcast", "unfurl_app_links"):
                if flag in body:
                    _require(type(body[flag]) is bool, "SLACK_SEND_FLAG_INVALID")
            body.pop("messageReviewed", None)
            caller_attestation = {"messageReviewed": True, "basis": "CALLER_ATTESTATION_ONLY"}
        else:
            raise ResourceError("UNSUPPORTED_OPERATION")

    is_write = (service, op) in _WRITE_OPS
    request = {
        "schema": "KOUSEI_HOST_RESOURCE_REQUEST_v002",
        "decision": "HOST_CONNECTOR_ACTION_REQUIRED",
        "runtimeId": runtime_id,
        "projectId": project_id,
        "service": service,
        "operation": op,
        "locator": locator,
        "payload": body,
        "hostCapability": capability,
        "credentialMode": "HOST_MANAGED_ONLY",
        "connectionVerified": False,
        "actualHostActionPerformed": False,
        "writeRequested": is_write,
        "runtimeWriteAuthorized": False,
        "hostMustVerifyExplicitUserApproval": is_write,
        "dbCommitAllowed": False,
        "runtimeBootAllowed": True,
    }
    if host_injected_arguments:
        request["hostInjectedArguments"] = host_injected_arguments
    if host_preconditions:
        request["hostPreconditions"] = host_preconditions
    if caller_attestation:
        request["callerAttestation"] = caller_attestation
        request["hostMustVerifyExplicitUserApproval"] = True
    return request

def _inventory_map(rows: Any) -> dict[str, str]:
    result = {}
    if isinstance(rows, Mapping):
        iterable = rows.items()
    else:
        iterable = rows
    for name, content in iterable:
        _require(isinstance(name, str) and name and name not in result, "INVENTORY_DUPLICATE_OR_INVALID")
        digest = content if isinstance(content, str) and re.fullmatch(r"[0-9a-f]{64}", content) else hashlib.sha256(content).hexdigest()
        _require(isinstance(digest, str) and re.fullmatch(r"[0-9a-f]{64}", digest), "INVENTORY_HASH_INVALID")
        result[name] = digest
    return result

def inspect_shelves(project_id: str, expected: Mapping[str, str],
                    read_current: Callable[[], tuple[str, Any]] | None) -> dict:
    base = {
        "projectId": project_id,
        "runtimeBootAllowed": True,
        "hostCertified": False,
        "authority": "OBSERVATION_ONLY",
    }
    if not callable(read_current):
        return {**base, "state": "UNKNOWN", "reason": "HOST_READER_NOT_SUPPLIED"}
    try:
        actual_project, rows = read_current()
        current = _inventory_map(rows)
        wanted = dict(expected)
        _require(all(isinstance(k, str) and isinstance(v, str) and
                     re.fullmatch(r"[0-9a-f]{64}", v) for k, v in wanted.items()),
                 "EXPECTED_INVENTORY_INVALID")
        if actual_project != project_id:
            return {**base, "state": "UNKNOWN", "reason": "PROJECT_SCOPE_MISMATCH"}
        if set(current) != set(wanted):
            return {
                **base, "state": "SCOPE_MISMATCH",
                "missing": sorted(set(wanted) - set(current)),
                "extra": sorted(set(current) - set(wanted)),
            }
        changed = sorted(k for k in wanted if wanted[k] != current[k])
        if changed:
            return {**base, "state": "DIFFERENT", "changed": changed}
        return {**base, "state": "MATCH_AT_READ"}
    except Exception as exc:
        return {**base, "state": "UNKNOWN", "reason": type(exc).__name__}

def prepare_notice(project_id: str, runtime_id: str,
                   before: Mapping[str, str], after: Mapping[str, str]) -> dict:
    _require(project_id == PROJECT_ID, "PROJECT_ID_MISMATCH")
    _require(runtime_id == RUNTIME_ID, "RUNTIME_ID_MISMATCH")
    b = dict(before); a = dict(after)
    if set(b) != set(a):
        return {
            "state": "NOTICE_HOLD_SCOPE_CHANGE",
            "projectId": project_id,
            "runtimeId": runtime_id,
            "added": sorted(set(a) - set(b)),
            "removed": sorted(set(b) - set(a)),
            "externalWritePerformed": False,
            "hostExplicitApprovalRequired": True,
        }
    changes = [{"name": name, "before": b[name], "after": a[name]}
               for name in sorted(b) if b[name] != a[name]]
    if not changes:
        return {"state": "NO_CHANGE", "externalWritePerformed": False}
    return {
        "state": "NOTICE_DRAFT",
        "projectId": project_id,
        "runtimeId": runtime_id,
        "changes": changes,
        "paperUpdate": "DRAFT_ONLY",
        "slackNotification": "OPTIONAL_DRAFT_ONLY",
        "externalWritePerformed": False,
        "hostExplicitApprovalRequired": True,
    }

def verify_notion_scope(root_page_id: str, target_page_id: str,
                        ancestor_ids: list[str] | None) -> dict:
    if target_page_id == root_page_id:
        return {"state": "ROOT_PAGE", "verified": True, "authority": "NON_CANONICAL_REFERENCE"}
    if ancestor_ids is None or not isinstance(ancestor_ids, list):
        return {"state": "SCOPE_UNVERIFIED", "verified": False}
    if root_page_id in ancestor_ids:
        return {"state": "VERIFIED", "verified": True, "authority": "NON_CANONICAL_REFERENCE"}
    return {"state": "SCOPE_MISMATCH", "verified": False}


def inspect_external_key_state(existing_documents, first_boot: bool = False) -> dict:
    """Inspect current Project key files without writing or silently replacing."""
    docs = list(existing_documents or [])
    if not docs:
        return {
            "state": "ASK_ONCE_IF_PROJECT_FIRST_BOOT" if first_boot else "DISABLED_NO_FILE",
            "runtimeBootAllowed": True,
            "connectionVerified": False,
        }
    if len(docs) != 1:
        return {
            "state": "AMBIGUOUS_EXTERNAL_KEYS",
            "runtimeBootAllowed": True,
            "connectionVerified": False,
        }
    try:
        raw = docs[0]
        if isinstance(raw, bytes):
            raw = raw.decode("utf-8")
        document = json.loads(raw) if isinstance(raw, str) else raw
        validate_keys(document)
    except (ValueError, TypeError, UnicodeError, ResourceError):
        return {
            "state": "INVALID_EXTERNAL_KEYS",
            "runtimeBootAllowed": True,
            "connectionVerified": False,
        }
    return {
        "state": "CONFIGURED" if any(
            row["enabled"] for row in document["services"].values()
        ) else "DISABLED_EXPLICIT",
        "runtimeBootAllowed": True,
        "connectionVerified": False,
        "services": document["services"],
    }

def build_initial_key_candidate(project_id: str, answers: Mapping[str, Any],
                                existing_documents=(), first_boot: bool = False) -> dict:
    """Build candidate bytes only after a first-boot, explicit four-service choice."""
    state = inspect_external_key_state(existing_documents, first_boot)
    if state["state"] != "ASK_ONCE_IF_PROJECT_FIRST_BOOT":
        return {
            **state,
            "candidate": None,
            "answerStatus": "NOT_APPLIED_EXISTING_OR_NOT_FIRST_BOOT",
        }
    try:
        document = {
            "schema_version": KEY_SCHEMA,
            "project_id": project_id,
            "services": dict(answers),
        }
        validate_keys(document, project_id, RUNTIME_ID)
    except (ValueError, TypeError, ResourceError):
        return {
            **state,
            "candidate": None,
            "answerStatus": "INVALID_ANSWERS_EXTERNAL_ONLY",
        }
    encoded = json.dumps(document, ensure_ascii=False, indent=2) + "\n"
    return {
        **state,
        "state": "CANDIDATE_USER_MUST_MOUNT",
        "candidate": encoded,
        "answerStatus": "EXPLICIT_CHOICES_VALIDATED",
        "connectionVerified": False,
        "externalWritePerformed": False,
    }
