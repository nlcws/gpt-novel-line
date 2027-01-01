"""Paper external-RAM state transition and write-proposal builder.

Paper is working-state/handoff only. This module prepares a proposal and never
writes to Paper. The caller must re-read before applying and the Host must
verify explicit user approval for every external mutation.
"""
from __future__ import annotations
import copy
import json

class PaperRamError(ValueError):
    pass

def _require(ok, code):
    if not ok:
        raise PaperRamError(code)

def prepare_rally_update(state: dict, thread_key: str, event_id: str,
                         work_state: dict | None = None, max_history: int = 5,
                         first_pair_completed: bool = False,
                         activation_evidence: str | None = None) -> dict:
    """Prepare one KOUSEI Paper-RAM transition without performing a write.

    A prepared-next thread is promoted only when the caller explicitly attests
    that its first completed user-request/assistant-final-response pair exists.
    The event key must be the exact next rally key. Replays are idempotent.
    """
    _require(isinstance(state, dict) and state.get("schema") == "KOSEI_PAPER_EXTERNAL_RAM_V001",
             "PAPER_RAM_SCHEMA_INVALID")
    _require(state.get("project_key") == "KOUSEI_PROJECT"
             and state.get("runtime_id") == "KOUSEI_KOUBOU", "PAPER_RAM_PROJECT_MISMATCH")
    _require(isinstance(thread_key, str) and thread_key.strip(), "THREAD_KEY_REQUIRED")
    _require(isinstance(event_id, str) and event_id.strip(), "EVENT_ID_REQUIRED")
    _require(isinstance(max_history, int) and not isinstance(max_history, bool)
             and 1 <= max_history <= 5, "HISTORY_LIMIT_INVALID")
    result = copy.deepcopy(state)
    ts = result.get("thread_state")
    _require(isinstance(ts, dict), "THREAD_STATE_INVALID")
    current = ts.get("current")
    nxt = ts.get("next")
    _require(isinstance(current, dict), "CURRENT_THREAD_STATE_INVALID")

    slot = None
    active = None
    activation_update = False
    if current.get("thread_key") == thread_key:
        slot, active = "current", current
        if current.get("status") in ("UNKNOWN_EARLY_HANDOFF", "UNKNOWN") or current.get("rally_count") is None:
            return {"state": "UNKNOWN_NO_INCREMENT", "proposed": None, "writeRequested": False}
        if current.get("status") != "ACTIVE":
            return {"state": "THREAD_STATE_NOT_ACTIVE", "proposed": None, "writeRequested": False}
    elif (current.get("thread_key") is None
          and current.get("status") in ("UNKNOWN_EARLY_HANDOFF", "UNKNOWN")
          and thread_key == current.get("thread_label")):
        return {"state": "UNKNOWN_NO_INCREMENT", "proposed": None, "writeRequested": False}
    elif isinstance(nxt, dict) and nxt.get("thread_key") == thread_key:
        slot, active = "next", nxt
        if nxt.get("status") == "PREPARED_NOT_ACTIVE":
            if not first_pair_completed or not isinstance(activation_evidence, str) or not activation_evidence.strip():
                return {"state": "NEXT_THREAD_FIRST_PAIR_NOT_VERIFIED", "proposed": None, "writeRequested": False}
            activation_update = True
        elif nxt.get("status") != "ACTIVE":
            return {"state": "NEXT_THREAD_NOT_ACTIVE", "proposed": None, "writeRequested": False}
    else:
        return {"state": "THREAD_KEY_MISMATCH", "proposed": None, "writeRequested": False}

    recent = active.get("recent_event_ids", [])
    if recent is None:
        recent = []
    _require(isinstance(recent, list) and all(isinstance(x, str) and x for x in recent),
             "RECENT_EVENT_LIST_INVALID")
    if event_id == active.get("last_event_id") or event_id in recent:
        return {
            "state": "DUPLICATE_NO_INCREMENT",
            "count": active.get("rally_count"),
            "proposed": None,
            "writeRequested": False,
        }

    count = active.get("rally_count")
    limit = active.get("limit", 50)
    _require(isinstance(count, int) and not isinstance(count, bool) and count >= 0,
             "RALLY_COUNT_INVALID")
    _require(isinstance(limit, int) and not isinstance(limit, bool) and 1 <= limit <= 50,
             "RALLY_LIMIT_INVALID")
    if count >= limit:
        return {"state": "TRANSFER_REQUIRED", "count": count, "proposed": None, "writeRequested": False}

    expected_event = f"{thread_key}:RALLY:{count + 1:04d}"
    if event_id != expected_event:
        return {"state": "RALLY_EVENT_ID_MISMATCH", "expected_event_id": expected_event,
                "proposed": None, "writeRequested": False}

    active_new = {
        "thread_key": thread_key,
        "rally_count": count + 1,
        "limit": limit,
        "status": "ACTIVE",
        "last_event_id": event_id,
        "recent_event_ids": (recent + [event_id])[-5:],
    }
    label = active.get("thread_label")
    if isinstance(label, str) and label.strip():
        active_new["thread_label"] = label
    if slot == "next":
        ts["current"] = active_new
        ts.pop("next", None)
    else:
        ts["current"] = active_new

    old_work = result.get("work_state", {})
    _require(isinstance(old_work, dict), "WORK_STATE_INVALID")
    if work_state is not None:
        _require(isinstance(work_state, dict), "WORK_STATE_UPDATE_INVALID")
        allowed = {"current", "next", "holds", "convergence_state"}
        _require(set(work_state).issubset(allowed), "WORK_STATE_FIELDS_INVALID")
        for field in ("current", "next"):
            if field in work_state:
                _require(isinstance(work_state[field], str) and work_state[field].strip(),
                         "WORK_STATE_TEXT_INVALID:" + field)
        if "holds" in work_state:
            _require(isinstance(work_state["holds"], list)
                     and all(isinstance(x, str) and x.strip() for x in work_state["holds"]),
                     "WORK_STATE_HOLDS_INVALID")
        if "convergence_state" in work_state:
            _require(isinstance(work_state["convergence_state"], str)
                     and work_state["convergence_state"].strip(), "WORK_STATE_CONVERGENCE_INVALID")
        history = result.setdefault("history", {"max_items": max_history, "items": []})
        _require(isinstance(history, dict) and isinstance(history.get("items", []), list),
                 "HISTORY_INVALID")
        history["max_items"] = max_history
        history["items"] = (history.get("items", []) + [{
            "thread_key": thread_key,
            "event_id": event_id,
            "rally_count": count + 1,
            "previous": old_work.get("current"),
            "current": work_state.get("current", old_work.get("current")),
            "next": work_state.get("next", old_work.get("next")),
        }])[-max_history:]
        result["work_state"] = {
            "previous": old_work.get("current"),
            "current": work_state.get("current", old_work.get("current")),
            "next": work_state.get("next", old_work.get("next")),
            "holds": work_state.get("holds", old_work.get("holds", [])),
            "references": old_work.get("references", []),
            "stop_lock": old_work.get("stop_lock", []),
            "work_unit": old_work.get("work_unit"),
            "convergence_state": work_state.get("convergence_state", old_work.get("convergence_state")),
            "update_state": "READ_UPDATE_VERIFY_REQUIRED",
        }
    return {
        "state": "UPDATE_PROPOSAL",
        "thread_slot": slot,
        "activation_evidence": activation_evidence if activation_update else None,
        "activation_evidence_is_caller_attestation": activation_update,
        "count": count + 1,
        "limit": limit,
        "remaining": limit - (count + 1),
        "proposed": result,
        "writeRequested": True,
        "runtimeWriteAuthorized": False,
        "hostMustVerifyExplicitUserApproval": True,
        "paperIsCanon": False,
    }


def extract_external_ram(document: dict,
                         section_title: str = "構成工房｜外部RAM（暫定）") -> dict:
    _require(isinstance(document, dict), "PAPER_DOCUMENT_INVALID")
    lines = document.get("sectionLines")
    _require(isinstance(lines, list), "PAPER_LINES_MISSING")
    heading = "## " + section_title
    matches = [x for x in lines if isinstance(x, dict) and x.get("markdown") == heading]
    _require(len(matches) == 1, "PAPER_RAM_SECTION_NOT_UNIQUE")
    section_id = matches[0].get("sectionId")
    _require(isinstance(section_id, str) and section_id, "PAPER_RAM_SECTION_ID_MISSING")
    section_rows = [x for x in lines
                    if isinstance(x, dict) and x.get("sectionId") == section_id
                    and isinstance(x.get("sectionLine"), int) and x.get("sectionLine") > 0]
    section_rows.sort(key=lambda x: x["sectionLine"])
    body = [x.get("markdown") for x in section_rows]
    _require(body and all(isinstance(x, str) for x in body), "PAPER_RAM_BODY_MISSING")
    while body and not body[0].strip():
        body.pop(0)
    while body and not body[-1].strip():
        body.pop()
    try:
        state = json.loads("\n".join(body))
    except (ValueError, TypeError) as exc:
        raise PaperRamError("PAPER_RAM_JSON_INVALID") from exc
    _require(isinstance(state, dict) and state.get("schema") == "KOSEI_PAPER_EXTERNAL_RAM_V001",
             "PAPER_RAM_SCHEMA_INVALID")
    return state

def prepare_paper_ram_update(document: dict, thread_key: str, event_id: str,
                             work_state: dict | None = None,
                             first_pair_completed: bool = False,
                             activation_evidence: str | None = None) -> dict:
    state = extract_external_ram(document)
    transition = prepare_rally_update(
        state, thread_key, event_id, work_state,
        first_pair_completed=first_pair_completed,
        activation_evidence=activation_evidence,
    )
    if transition.get("state") != "UPDATE_PROPOSAL":
        return transition
    request = prepare_paper_apply_request(document, transition["proposed"])
    return {**transition, "paperRequest": request}

def prepare_paper_apply_request(document: dict, proposed_state: dict,
                                section_title: str = "構成工房｜外部RAM（暫定）") -> dict:
    _require(isinstance(document, dict), "PAPER_DOCUMENT_INVALID")
    doc_id = document.get("docId")
    revision = document.get("revision")
    lines = document.get("sectionLines")
    _require(isinstance(doc_id, str) and doc_id, "PAPER_DOC_ID_MISSING")
    _require((isinstance(revision, str) and bool(revision))
             or (isinstance(revision, int) and not isinstance(revision, bool) and revision >= 0),
             "PAPER_REVISION_MISSING")
    _require(isinstance(lines, list) and lines, "PAPER_LINES_MISSING")
    threads = document.get("threads", [])
    _require(isinstance(threads, list), "PAPER_THREADS_INVALID")
    _require(not threads, "PAPER_COMMENT_THREADS_PRESENT_BULK_REWRITE_HOLD")
    heading = "## " + section_title
    hits = [x for x in lines if isinstance(x, dict) and x.get("markdown") == heading]
    _require(len(hits) == 1, "PAPER_RAM_SECTION_NOT_UNIQUE")
    section_id = hits[0].get("sectionId")
    _require(isinstance(section_id, str) and section_id, "PAPER_RAM_SECTION_ID_MISSING")
    serialized = json.dumps(proposed_state, ensure_ascii=False, indent=2).splitlines()
    body_lines = []
    inserted = False
    for line in lines:
        _require(isinstance(line, dict) and isinstance(line.get("markdown"), str),
                 "PAPER_LINE_INVALID")
        if line.get("sectionId") == section_id:
            if not inserted:
                body_lines.append(heading)
                body_lines.extend(serialized)
                inserted = True
            continue
        body_lines.append(line["markdown"])
    _require(inserted, "PAPER_RAM_SECTION_NOT_FOUND")
    while body_lines and not body_lines[-1].strip():
        body_lines.pop()
    return {
        "decision": "HOST_CONNECTOR_ACTION_REQUIRED",
        "hostCapability": "paper.apply_markdown",
        "docRef": doc_id,
        "baseRevision": revision,
        "bodyMarkdown": "\n".join(body_lines),
        "writeRequested": True,
        "runtimeWriteAuthorized": False,
        "hostMustVerifyExplicitUserApproval": True,
        "reReadAfterWriteRequired": True,
        "paperIsCanon": False,
    }
