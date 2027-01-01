"""Portable optional external-resource bridge.

Pure standard-library request builder. It never imports provider SDKs, opens
network connections, stores credentials, performs external writes, or changes
Project authority. The caller supplies the expected Project/runtime identity.
"""
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any, Mapping, Iterable

KEY_SCHEMA = "PROJECT_EXTERNAL_KEYS_v002"
SERVICE_FIELDS = {
    "dropbox": "runtime_folders",
    "paper": "document_id",
    "notion": "page_id",
    "slack": "channel_id",
}
HOST_CAPABILITIES = {
    ("dropbox", "LIST_FOLDER"): "dropbox.list_folder",
    ("dropbox", "SEARCH"): "dropbox.search",
    ("dropbox", "FETCH"): "dropbox.fetch",
    ("dropbox", "METADATA"): "dropbox.get_file_metadata",
    ("dropbox", "UPLOAD"): "dropbox.upload_file",
    ("paper", "READ"): "paper.read_document",
    ("paper", "UPDATE"): "paper.edit_content",
    ("paper", "APPLY"): "paper.apply_markdown",
    ("notion", "SEARCH"): "notion.search",
    ("notion", "FETCH"): "notion.fetch",
    ("notion", "QUERY"): "notion.query_data_sources",
    ("notion", "CREATE_PAGE"): "notion.create_pages",
    ("notion", "UPDATE_PAGE"): "notion.update_page",
    ("slack", "READ"): "slack.read_channel",
    ("slack", "DRAFT"): "slack.send_message_draft",
    ("slack", "SEND"): "slack.send_message",
}
WRITE_OPS = {
    ("dropbox", "UPLOAD"),
    ("paper", "UPDATE"), ("paper", "APPLY"),
    ("notion", "CREATE_PAGE"), ("notion", "UPDATE_PAGE"),
    ("slack", "DRAFT"), ("slack", "SEND"),
}
CREDENTIAL_KEY = re.compile(r"(?i)(token|secret|password|credential|api[_-]?key)")
CREDENTIAL_VALUE = re.compile(
    r"(?i)(access_token\s*=|refresh_token\s*=|api[_-]?key\s*=|"
    r"authorization\s*:|bearer\s+[A-Za-z0-9._-]{8,}|"
    r"[?&#](?:token|key|sig)=|xox[baprs]-[A-Za-z0-9-]{8,}|"
    r"gh[pousr]_[A-Za-z0-9]{12,}|sk-[A-Za-z0-9]{12,})"
)
IDENTIFIER = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$")


class BridgeError(ValueError):
    """Configuration or request rejected without affecting normal Runtime work."""


ResourceError = BridgeError


def _require(ok: bool, code: str) -> None:
    if not ok:
        raise BridgeError(code)


def _base(decision: str, **extra: Any) -> dict:
    return {
        "decision": decision,
        "runtimeBootAllowed": True,
        "actualHostActionPerformed": False,
        "externalWritePerformed": False,
        "authorityEffect": "NONE",
        "fallback": "CONTINUE_WITH_PROJECT_MOUNT_AND_LOCAL_RUNTIME",
        **extra,
    }


def _reject_secrets(value: Any) -> None:
    if isinstance(value, dict):
        for key, child in value.items():
            _require(not CREDENTIAL_KEY.search(str(key)), "CREDENTIAL_FIELD_FORBIDDEN")
            _reject_secrets(child)
    elif isinstance(value, list):
        for child in value:
            _reject_secrets(child)
    elif isinstance(value, str):
        _require(not CREDENTIAL_VALUE.search(value), "CREDENTIAL_LIKE_VALUE_FORBIDDEN")


def validate_project_keys(
    document: Mapping[str, Any],
    expected_project_id: str,
    runtime_id: str,
) -> dict:
    """Validate Project-owned locators against identity supplied by the caller.

    The identity in the key file is never trusted as its own authority.
    """
    _require(isinstance(expected_project_id, str) and IDENTIFIER.fullmatch(expected_project_id),
             "EXPECTED_PROJECT_ID_INVALID")
    _require(isinstance(runtime_id, str) and IDENTIFIER.fullmatch(runtime_id),
             "RUNTIME_ID_INVALID")
    _require(isinstance(document, dict), "KEY_DOCUMENT_INVALID")
    _require(set(document) == {"schema_version", "project_id", "services"},
             "KEY_DOCUMENT_SHAPE")
    _require(document.get("schema_version") == KEY_SCHEMA, "KEY_SCHEMA_MISMATCH")
    _require(document.get("project_id") == expected_project_id, "PROJECT_ID_MISMATCH")
    services = document.get("services")
    _require(isinstance(services, dict) and set(services) == set(SERVICE_FIELDS),
             "SERVICE_SET_MISMATCH")

    for service, locator_field in SERVICE_FIELDS.items():
        row = services.get(service)
        _require(isinstance(row, dict), "SERVICE_ROW_INVALID:" + service)
        if service == "dropbox":
            _require(set(row) == {"enabled", "runtime_folders"}, "SERVICE_FIELDS:" + service)
            _require(type(row["enabled"]) is bool, "SERVICE_ENABLED_INVALID:" + service)
            folders = row["runtime_folders"]
            _require(isinstance(folders, dict), "SERVICE_LOCATOR_INVALID:" + service)
            for key, locator in folders.items():
                _require(isinstance(key, str) and IDENTIFIER.fullmatch(key),
                         "DROPBOX_RUNTIME_ID_INVALID")
                _require(isinstance(locator, str) and locator.strip() and len(locator) <= 1024,
                         "DROPBOX_RUNTIME_LOCATOR_INVALID")
            if row["enabled"]:
                _require(runtime_id in folders, "DROPBOX_RUNTIME_LOCATOR_MISSING")
            else:
                _require(not folders, "DISABLED_SERVICE_HAS_LOCATOR:" + service)
        else:
            _require(set(row) == {"enabled", locator_field}, "SERVICE_FIELDS:" + service)
            _require(type(row["enabled"]) is bool, "SERVICE_ENABLED_INVALID:" + service)
            locator = row[locator_field]
            if row["enabled"]:
                _require(isinstance(locator, str) and locator.strip() and len(locator) <= 1024,
                         "SERVICE_LOCATOR_INVALID:" + service)
            else:
                _require(locator is None, "DISABLED_SERVICE_HAS_LOCATOR:" + service)
    _reject_secrets(document)
    return document


def inspect_external_key_state(
    existing_documents: Iterable[Any],
    expected_project_id: str,
    runtime_id: str,
    first_boot: bool = False,
) -> dict:
    docs = list(existing_documents or [])
    if not docs:
        state = "ASK_ONCE_IF_PROJECT_FIRST_BOOT" if first_boot else "OPTIONAL_RESOURCE_NOT_CONFIGURED"
        return {**_base(state, connectionVerified=False), "state": state}
    if len(docs) != 1:
        state = "OPTIONAL_RESOURCE_CONFIG_AMBIGUOUS"
        return {**_base(state, connectionVerified=False), "state": state}
    try:
        raw = docs[0]
        if isinstance(raw, bytes):
            raw = raw.decode("utf-8")
        document = json.loads(raw) if isinstance(raw, str) else raw
        validate_project_keys(document, expected_project_id, runtime_id)
    except (ValueError, TypeError, UnicodeError, json.JSONDecodeError, BridgeError):
        state = "OPTIONAL_RESOURCE_CONFIG_REJECTED"
        return {**_base(state, connectionVerified=False), "state": state}
    state = "CONFIGURED" if any(row["enabled"] for row in document["services"].values()) else "DISABLED_EXPLICIT"
    return {**_base(
        state,
        connectionVerified=False,
        projectId=expected_project_id,
        runtimeId=runtime_id,
        services=document["services"],
    ), "state": state}


def _locator(document: dict, service: str, runtime_id: str) -> str:
    row = document["services"][service]
    if service == "dropbox":
        return row["runtime_folders"][runtime_id]
    return row[SERVICE_FIELDS[service]]


def _scoped_path(root: str, candidate: Any, allow_root: bool) -> str:
    _require(isinstance(candidate, str) and candidate.strip(), "DROPBOX_PATH_REQUIRED")
    _require(candidate == candidate.strip(), "DROPBOX_PATH_WHITESPACE_INVALID")
    _require("\\" not in candidate and not any(ord(ch) < 32 or ord(ch) == 127 for ch in candidate),
             "DROPBOX_PATH_CONTROL_OR_SEPARATOR_INVALID")
    _require("?" not in candidate and "#" not in candidate, "DROPBOX_PATH_QUERY_FRAGMENT_INVALID")
    root = root.rstrip("/")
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


def _thread_ts(value: Any) -> None:
    _require(isinstance(value, str) and re.fullmatch(r"\d{10}\.\d{6}", value),
             "SLACK_THREAD_TS_INVALID")


def build_host_request(
    document: Mapping[str, Any],
    service: str,
    operation: str,
    payload: Mapping[str, Any] | None,
    expected_project_id: str,
    runtime_id: str,
    available_host_capabilities: Iterable[str] | None = None,
) -> dict:
    keys = validate_project_keys(document, expected_project_id, runtime_id)
    _require(service in SERVICE_FIELDS, "UNKNOWN_SERVICE")
    op = str(operation).upper()
    capability = HOST_CAPABILITIES.get((service, op))
    _require(capability is not None, "UNSUPPORTED_OPERATION")
    row = keys["services"][service]
    if not row["enabled"]:
        return _base("OPTIONAL_RESOURCE_DISABLED", service=service)
    if available_host_capabilities is not None and capability not in set(available_host_capabilities):
        return _base(
            "OPTIONAL_RESOURCE_UNAVAILABLE",
            service=service,
            hostCapability=capability,
            connectionVerified=False,
            reason="HOST_CAPABILITY_NOT_AVAILABLE",
        )

    body = dict(payload or {})
    _require(isinstance(body, dict), "PAYLOAD_INVALID")
    _reject_secrets(body)
    locator = _locator(keys, service, runtime_id)
    injected, preconditions, attestation = [], [], None

    if service == "dropbox":
        if op == "LIST_FOLDER":
            allowed = {"path", "recursive", "max_results", "object_types"}
            _require(set(body) <= allowed, "DROPBOX_LIST_FIELDS_INVALID")
            body["path"] = _scoped_path(locator, body.get("path", locator), True)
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
            body["path"] = _scoped_path(locator, body.get("path", locator), True)
            if "max_results" in body:
                _require(type(body["max_results"]) is int and 1 <= body["max_results"] <= 1000,
                         "DROPBOX_MAX_RESULTS_INVALID")
            if "search_mode" in body:
                _require(body["search_mode"] in ("title_only",), "DROPBOX_SEARCH_MODE_INVALID")
            for flag in ("filename_only", "include_folders"):
                if flag in body:
                    _require(type(body[flag]) is bool, "DROPBOX_SEARCH_FLAG_INVALID")
        elif op in ("FETCH", "METADATA"):
            _require(set(body) == {"filePath"}, "DROPBOX_FILE_FIELDS_INVALID")
            file_path = _scoped_path(locator, body["filePath"], False)
            body = {"id": file_path} if op == "FETCH" else {"path_or_file_id": file_path}
        elif op == "UPLOAD":
            _require(set(body) == {"destinationPath"}, "DROPBOX_UPLOAD_FIELDS_INVALID")
            destination = _scoped_path(locator, body["destinationPath"], False)
            body = {"destination_path": destination}
            injected = ["source_file"]
            preconditions = [
                "DESTINATION_PARENT_MUST_EXIST",
                "SOURCE_FILE_MUST_BE_EXPLICITLY_SELECTED_IN_CONVERSATION",
            ]
        else:
            raise BridgeError("UNSUPPORTED_OPERATION")

    elif service == "paper":
        if op == "READ":
            _require(set(body) <= {"docRef"}, "PAPER_READ_FIELDS_INVALID")
            _require(body.get("docRef", locator) == locator, "PAPER_DOCUMENT_OVERRIDE_FORBIDDEN")
            body = {"docRef": locator}
        elif op == "UPDATE":
            _require(set(body) == {"docRef", "updateLines"}, "PAPER_UPDATE_FIELDS_INVALID")
            _require(body["docRef"] == locator, "PAPER_DOCUMENT_OVERRIDE_FORBIDDEN")
            _require(isinstance(body["updateLines"], list) and body["updateLines"],
                     "PAPER_UPDATE_LINES_INVALID")
        elif op == "APPLY":
            _require(set(body) == {"docRef", "baseRevision", "bodyMarkdown"},
                     "PAPER_APPLY_FIELDS_INVALID")
            _require(body["docRef"] == locator, "PAPER_DOCUMENT_OVERRIDE_FORBIDDEN")
            _require((isinstance(body["baseRevision"], str) and body["baseRevision"]) or
                     (type(body["baseRevision"]) is int and body["baseRevision"] >= 0),
                     "PAPER_REVISION_INVALID")
            _require(isinstance(body["bodyMarkdown"], str) and body["bodyMarkdown"],
                     "PAPER_MARKDOWN_INVALID")
        else:
            raise BridgeError("UNSUPPORTED_OPERATION")

    elif service == "notion":
        # The configured page is the Project-local Notion root. Search is
        # scoped by page_url; descendant fetch/update/query require Host-side
        # ancestry verification before any content is returned or changed.
        if op == "SEARCH":
            _require(set(body) <= {"query", "page_size", "max_highlight_length"},
                     "NOTION_SEARCH_FIELDS_INVALID")
            _require(isinstance(body.get("query"), str) and body["query"].strip(),
                     "NOTION_SEARCH_QUERY_REQUIRED")
            if "page_size" in body:
                _require(type(body["page_size"]) is int and 1 <= body["page_size"] <= 50,
                         "NOTION_SEARCH_PAGE_SIZE_INVALID")
            if "max_highlight_length" in body:
                _require(type(body["max_highlight_length"]) is int and
                         0 <= body["max_highlight_length"] <= 500,
                         "NOTION_SEARCH_HIGHLIGHT_LENGTH_INVALID")
            body["page_url"] = locator
            preconditions = ["SEARCH_MUST_REMAIN_SCOPED_TO_CONFIGURED_PROJECT_ROOT"]
        elif op == "FETCH":
            _require(set(body) <= {"id", "include_transcript", "include_discussions",
                                   "include_file_urls"},
                     "NOTION_FETCH_FIELDS_INVALID")
            target = body.get("id", locator)
            _require(isinstance(target, str) and target.strip() and len(target) <= 1024,
                     "NOTION_FETCH_TARGET_INVALID")
            if target == locator:
                preconditions = ["FETCH_CONFIGURED_PROJECT_ROOT"]
            else:
                preconditions = [
                    "HOST_MUST_FETCH_TARGET_AND_VERIFY_ANCESTOR_PATH_CONTAINS_CONFIGURED_PROJECT_ROOT",
                    "DO_NOT_RETURN_CONTENT_IF_ANCESTRY_CHECK_FAILS",
                ]
            body["id"] = target
        elif op == "QUERY":
            _require(set(body) == {"data"} and isinstance(body["data"], dict),
                     "NOTION_QUERY_FIELDS_INVALID")
            data = body["data"]
            mode = data.get("mode")
            if mode == "sql":
                _require(isinstance(data.get("data_source_urls"), list) and
                         1 <= len(data["data_source_urls"]) <= 10 and
                         all(isinstance(x, str) and x.startswith("collection://")
                             for x in data["data_source_urls"]),
                         "NOTION_QUERY_DATA_SOURCES_INVALID")
                sql = data.get("query")
                _require(isinstance(sql, str) and
                         re.match(r"(?is)^\s*(SELECT|WITH)\b", sql) is not None and
                         ";" not in sql,
                         "NOTION_QUERY_SQL_READ_ONLY_REQUIRED")
            elif mode == "rows":
                _require(isinstance(data.get("data_source_url"), str) and
                         data["data_source_url"].startswith("collection://"),
                         "NOTION_QUERY_DATA_SOURCE_INVALID")
                if "limit" in data:
                    _require(type(data["limit"]) is int and 1 <= data["limit"] <= 100,
                             "NOTION_QUERY_LIMIT_INVALID")
            elif mode == "view":
                _require(isinstance(data.get("view_url"), str) and
                         (data["view_url"].startswith("https://app.notion.com/") or
                          data["view_url"].startswith("https://www.notion.so/") or
                          data["view_url"].startswith("https://notion.so/")),
                         "NOTION_QUERY_VIEW_URL_INVALID")
            else:
                raise BridgeError("NOTION_QUERY_MODE_INVALID")
            preconditions = [
                "HOST_MUST_RESOLVE_EACH_DATA_SOURCE_OR_VIEW_AND_VERIFY_ANCESTRY_WITHIN_CONFIGURED_PROJECT_ROOT",
                "QUERY_IS_READ_ONLY",
            ]
        elif op == "CREATE_PAGE":
            _require(set(body) <= {"title", "content", "icon", "cover", "full_width"},
                     "NOTION_CREATE_FIELDS_INVALID")
            title = body.get("title")
            _require(isinstance(title, str) and title.strip() and len(title) <= 200,
                     "NOTION_CREATE_TITLE_REQUIRED")
            if "content" in body:
                _require(isinstance(body["content"], str) and len(body["content"]) <= 200000,
                         "NOTION_CREATE_CONTENT_INVALID")
            if "icon" in body:
                _require(isinstance(body["icon"], str) and len(body["icon"]) <= 1024,
                         "NOTION_CREATE_ICON_INVALID")
            if "cover" in body:
                _require(isinstance(body["cover"], str) and len(body["cover"]) <= 8192,
                         "NOTION_CREATE_COVER_INVALID")
            if "full_width" in body:
                _require(type(body["full_width"]) is bool, "NOTION_CREATE_FULL_WIDTH_INVALID")
            page = {"properties": {"title": title}}
            for key in ("content", "icon", "cover", "full_width"):
                if key in body:
                    page[key] = body[key]
            body = {"allow_async": False, "parent": {"page_id": locator}, "pages": [page]}
            preconditions = [
                "CREATE_ONLY_AS_CHILD_OF_CONFIGURED_PROJECT_ROOT",
                "CONTENT_MUST_FOLLOW_NOTION_FLAVORED_MARKDOWN_SPEC",
                "HOST_MUST_VERIFY_EXPLICIT_USER_APPROVAL",
            ]
        elif op == "UPDATE_PAGE":
            _require("page_id" in body and "command" in body,
                     "NOTION_UPDATE_TARGET_AND_COMMAND_REQUIRED")
            target = body["page_id"]
            _require(isinstance(target, str) and target.strip() and len(target) <= 1024,
                     "NOTION_UPDATE_TARGET_INVALID")
            command = body["command"]
            _require(command in ("update_content", "insert_content", "update_properties"),
                     "NOTION_UPDATE_COMMAND_NOT_ALLOWED")
            if command == "update_content":
                _require(set(body) == {"page_id", "command", "content_updates"} and
                         isinstance(body["content_updates"], list) and body["content_updates"],
                         "NOTION_UPDATE_CONTENT_FIELDS_INVALID")
                for item in body["content_updates"]:
                    _require(isinstance(item, dict) and
                             set(item) <= {"old_str", "new_str"} and
                             isinstance(item.get("old_str"), str) and item["old_str"] and
                             isinstance(item.get("new_str"), str),
                             "NOTION_UPDATE_CONTENT_ITEM_INVALID")
            elif command == "insert_content":
                _require(set(body) <= {"page_id", "command", "content", "position"} and
                         isinstance(body.get("content"), str) and body["content"],
                         "NOTION_INSERT_CONTENT_FIELDS_INVALID")
            elif command == "update_properties":
                _require(set(body) <= {"page_id", "command", "properties", "icon",
                                       "cover", "full_width", "small_text"} and
                         ("properties" in body or any(k in body for k in
                          ("icon", "cover", "full_width", "small_text"))),
                         "NOTION_UPDATE_PROPERTIES_FIELDS_INVALID")
            preconditions = [
                "HOST_MUST_FETCH_TARGET_AND_VERIFY_ANCESTOR_PATH_CONTAINS_CONFIGURED_PROJECT_ROOT",
                "HOST_MUST_PRESERVE_CHILD_PAGES_DATABASES_AND_UNRELATED_CONTENT",
                "HOST_MUST_FETCH_TARGET_AND_VERIFY_PAGE_OR_DATABASE_PROPERTY_SCHEMA",
                "CONTENT_MUST_FOLLOW_NOTION_FLAVORED_MARKDOWN_SPEC",
                "HOST_MUST_VERIFY_EXPLICIT_USER_APPROVAL",
            ]
        else:
            raise BridgeError("UNSUPPORTED_OPERATION")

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
        elif op in ("DRAFT", "SEND"):
            allowed = {"channel_id", "message", "thread_ts", "file_ids"}
            if op == "SEND":
                allowed |= {"messageReviewed", "reply_broadcast", "unfurl_app_links"}
            _require(set(body) <= allowed, "SLACK_MESSAGE_FIELDS_INVALID")
            _require(isinstance(body.get("message"), str) and 0 < len(body["message"]) <= 5000,
                     "SLACK_MESSAGE_INVALID")
            if op == "SEND":
                _require(body.get("messageReviewed") is True, "SLACK_MESSAGE_NOT_REVIEWED")
                body.pop("messageReviewed", None)
                for flag in ("reply_broadcast", "unfurl_app_links"):
                    if flag in body:
                        _require(type(body[flag]) is bool, "SLACK_SEND_FLAG_INVALID")
                attestation = {"messageReviewed": True, "basis": "CALLER_ATTESTATION_ONLY"}
            if "thread_ts" in body:
                _thread_ts(body["thread_ts"])
            if "file_ids" in body:
                _require(isinstance(body["file_ids"], list) and len(body["file_ids"]) <= 10 and
                         all(isinstance(x, str) and x for x in body["file_ids"]),
                         "SLACK_FILE_IDS_INVALID")
        else:
            raise BridgeError("UNSUPPORTED_OPERATION")

    write = (service, op) in WRITE_OPS
    request = _base(
        "HOST_CONNECTOR_ACTION_REQUIRED",
        schema="OPTIONAL_HOST_RESOURCE_REQUEST_V001",
        projectId=expected_project_id,
        runtimeId=runtime_id,
        service=service,
        operation=op,
        locator=locator,
        payload=body,
        hostCapability=capability,
        credentialMode="HOST_MANAGED_ONLY",
        connectionVerified=False,
        writeRequested=write,
        runtimeWriteAuthorized=False,
        hostMustVerifyExplicitUserApproval=write,
        authorityEffect="NONE",
    )
    if service == "notion":
        request["scopeRootPageId"] = locator
    if injected:
        request["hostInjectedArguments"] = injected
    if preconditions:
        request["hostPreconditions"] = preconditions
    if attestation:
        request["callerAttestation"] = attestation
        request["hostMustVerifyExplicitUserApproval"] = True
    return request


def prepare_from_mount(
    mount_dir: str | Path,
    expected_project_id: str,
    runtime_id: str,
    service: str,
    operation: str,
    payload: Mapping[str, Any] | None = None,
    available_host_capabilities: Iterable[str] | None = None,
    first_boot: bool = False,
) -> dict:
    """Optional sidecar entrypoint. Every config/provider failure degrades locally."""
    path = Path(mount_dir) / "PROJECT_EXTERNAL_KEYS.json"
    if not path.is_file():
        return inspect_external_key_state([], expected_project_id, runtime_id, first_boot)
    try:
        raw = path.read_bytes()
        state = inspect_external_key_state([raw], expected_project_id, runtime_id, first_boot)
        if state["state"] not in ("CONFIGURED", "DISABLED_EXPLICIT"):
            return state
        document = json.loads(raw.decode("utf-8"))
        request = build_host_request(
            document, service, operation, payload, expected_project_id, runtime_id,
            available_host_capabilities=available_host_capabilities,
        )
        return {**request, "keyState": state["state"]}
    except (OSError, ValueError, TypeError, UnicodeError, json.JSONDecodeError, BridgeError):
        return _base("OPTIONAL_RESOURCE_CONFIG_REJECTED", connectionVerified=False)


def normalize_host_failure(service: str, operation: str, error_code: str = "HOST_ACTION_FAILED") -> dict:
    """Convert an unavailable/failed Host call into a non-blocking local fallback.

    For a write with unknown outcome, never auto-retry. Re-read the target first.
    """
    op = str(operation).upper()
    is_write = (service, op) in WRITE_OPS
    safe_code = re.sub(r"[^A-Z0-9_]", "_", str(error_code).upper())[:64] or "HOST_ACTION_FAILED"
    return _base(
        "OPTIONAL_RESOURCE_UNAVAILABLE",
        service=service,
        operation=op,
        reason=safe_code,
        externalWriteOutcome="UNKNOWN" if is_write else "NOT_PERFORMED",
        retryRule="RE_READ_BEFORE_RETRY" if is_write else "RETRY_ONLY_ON_EXPLICIT_REQUEST",
    )
