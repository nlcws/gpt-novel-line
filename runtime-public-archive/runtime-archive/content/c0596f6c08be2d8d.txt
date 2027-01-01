#!/usr/bin/env python3
"""Optional, local and auditable rally counter for Chat AI Runtime handoffs.

A rally is a completed user-request/assistant-response pair, not a tool call.
This CLI never reads host chat history, cannot calculate token budget, cannot
migrate a chat, and cannot attest that a supplied count is true.
Project state MUST be stored outside the portable Runtime directory.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import tempfile
from pathlib import Path

SCHEMA = "KOSEI_RALLY_STATE_V001"
HARD_LIMIT = 50
PHASES = {"NORMAL", "PREPARE_HANDOFF", "BUILD_HANDOFF", "FINAL_PREFLIGHT",
          "TRANSFER_REQUIRED", "OVER_LIMIT_STOP", "UNKNOWN_EARLY_TRANSFER"}

class CounterError(ValueError):
    pass


def checked_integer(value, name="rallies"):
    if isinstance(value, bool) or not isinstance(value, int) or value < 0:
        raise CounterError(f"{name} must be a nonnegative integer")
    return value


def checked_limit(limit):
    if isinstance(limit, bool) or not isinstance(limit, int) or not 1 <= limit <= HARD_LIMIT:
        raise CounterError("project limit must be between 1 and 50")
    return limit


def phase_for(count: int | None, limit: int = HARD_LIMIT, early: bool = False) -> str:
    checked_limit(limit)
    if count is None or early:
        return "UNKNOWN_EARLY_TRANSFER"
    checked_integer(count)
    if count > HARD_LIMIT:
        return "OVER_LIMIT_STOP"
    if count >= limit:
        return "TRANSFER_REQUIRED"
    if count >= 48:
        return "FINAL_PREFLIGHT"
    if count >= 45:
        return "BUILD_HANDOFF"
    if count >= 40:
        return "PREPARE_HANDOFF"
    return "NORMAL"


def report(count: int | None, limit: int = HARD_LIMIT, *, early: bool = False,
           basis: str | None = None, thread_id: str | None = None) -> dict:
    phase = phase_for(count, limit, early)
    return {"schema": "KOSEI_RALLY_ASSESSMENT_V001", "thread_id": thread_id,
            "count": count, "max_rallies": limit,
            "remaining": max(0, limit - count) if count is not None else None,
            "phase": phase,
            "action": {
                "NORMAL": "continue; show count in every completed assistant reply",
                "PREPARE_HANDOFF": "begin CURRENT/source/authority/STOP inventory",
                "BUILD_HANDOFF": "prepare restartable handoff and physical mount artifacts",
                "FINAL_PREFLIGHT": "complete handoff; do not start large new work",
                "TRANSFER_REQUIRED": "stop normal work and hand off to new thread",
                "OVER_LIMIT_STOP": "stop: stated limit exceeded; do not continue normal work",
                "UNKNOWN_EARLY_TRANSFER": "mark count unknown; recover evidence or hand off early"
            }[phase],
            "basis": basis,
            "host_count_verified": False,
            "automatic_host_monitoring": False,
            "automatic_host_transfer": False,
            "mt00_rally50_trigger": {
                "activation_required": count == 50 and limit == 50 and not early,
                "origin": "RUNTIME_AUTO" if count == 50 and limit == 50 and not early else None,
                "condition": "exact recorded rally 50; invoke KC-local MT00 guard in same assistant turn",
                "host_execution_requires_caller": True
            }}


def _nonempty(value: str, name: str):
    if not isinstance(value, str) or not value.strip():
        raise CounterError(f"{name} is required")
    if len(value) > 300:
        raise CounterError(f"{name} too long")
    return value.strip()


def _read_state(path: Path) -> dict:
    try:
        s = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, UnicodeError, ValueError) as exc:
        raise CounterError(f"cannot read state: {exc}") from exc
    if (not isinstance(s, dict) or s.get("schema") != SCHEMA
        or not isinstance(s.get("thread_id"), str) or not s["thread_id"]
        or not isinstance(s.get("basis"), str) or not s["basis"]
        or not isinstance(s.get("events"), list)
        or len(s["events"]) != len(set(s["events"]))
        or not all(isinstance(x, str) and x for x in s["events"])):
        raise CounterError("state format invalid")
    checked_limit(s.get("limit"))
    count = s.get("count")
    if count is not None:
        checked_integer(count)
        if count > s["limit"]:
            raise CounterError("stored count exceeds handoff limit")
    return s


def _write_new(path: Path, state: dict):
    path.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(state, ensure_ascii=False, sort_keys=True, indent=2) + "\n"
    try:
        # Exclusive create prevents silent reset of a thread's counter.
        with path.open("x", encoding="utf-8") as f:
            f.write(payload)
    except FileExistsError as exc:
        raise CounterError("state already exists; never silently reinitialize") from exc


def _replace(path: Path, state: dict):
    payload = json.dumps(state, ensure_ascii=False, sort_keys=True, indent=2) + "\n"
    temp_name = None
    try:
        with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent,
                                         prefix=".rally_", suffix=".tmp", delete=False) as tmp:
            temp_name = tmp.name
            tmp.write(payload)
        os.replace(temp_name, path)
    finally:
        if temp_name and os.path.exists(temp_name):
            os.unlink(temp_name)


def init_state(path: Path, thread_id: str, count: int = 0, basis: str = "", limit: int = 50):
    thread_id = _nonempty(thread_id, "thread ID")
    checked_integer(count); checked_limit(limit)
    if count > limit:
        raise CounterError("initial count beyond project limit")
    if count != 0:
        basis = _nonempty(basis, "basis for nonzero seed")
    else:
        basis = _nonempty(basis or "new thread at zero", "basis")
    data = {"schema": SCHEMA, "thread_id": thread_id, "count": count, "limit": limit,
            "basis": basis, "events": [], "last_known_count": count}
    _write_new(path, data)
    return report(count, limit, basis=basis, thread_id=thread_id)


def advance(path: Path, thread_id: str, event_id: str):
    event_id = _nonempty(event_id, "event ID")
    thread_id = _nonempty(thread_id, "thread ID")
    state = _read_state(path)
    if state["thread_id"] != thread_id:
        raise CounterError("thread ID mismatch: cannot reuse counter across threads")
    if event_id in state["events"]:
        out = report(state["count"], state["limit"], basis=state["basis"], thread_id=thread_id)
        out["idempotent_replay"] = True
        return out
    if state["count"] is None:
        raise CounterError("count UNKNOWN: reconcile from transcript or hand off early")
    if state["count"] >= state["limit"]:
        raise CounterError("handoff limit reached: no further normal rally")
    state["count"] += 1
    state["last_known_count"] = state["count"]
    state["events"].append(event_id)
    _replace(path, state)
    out = report(state["count"], state["limit"], basis=state["basis"], thread_id=thread_id)
    out["idempotent_replay"] = False
    return out


def unknown(path: Path, thread_id: str, reason: str):
    reason = _nonempty(reason, "reason")
    state = _read_state(path)
    if state["thread_id"] != thread_id:
        raise CounterError("thread ID mismatch")
    state["last_known_count"] = state.get("count") if state.get("count") is not None else state.get("last_known_count")
    state["count"] = None
    state["basis"] = f"UNKNOWN: {reason}"
    _replace(path, state)
    out = report(None, state["limit"], early=True, basis=state["basis"], thread_id=thread_id)
    out["last_known_count"] = state["last_known_count"]
    return out


def reconcile(path: Path, thread_id: str, count: int, basis: str):
    checked_integer(count)
    basis = _nonempty(basis, "reconciliation basis")
    state = _read_state(path)
    if state["thread_id"] != thread_id:
        raise CounterError("thread ID mismatch")
    if count > state["limit"]:
        raise CounterError("observed count beyond project limit: hand off early")
    known = state.get("last_known_count", 0)
    if count < known:
        raise CounterError("reconciliation cannot silently decrease known count")
    state["count"] = count
    state["last_known_count"] = count
    state["basis"] = basis
    _replace(path, state)
    return report(count, state["limit"], basis=basis, thread_id=thread_id)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    p = sub.add_parser("assess", help="stateless assessment, no claimed host visibility")
    p.add_argument("--count", type=int)
    p.add_argument("--limit", type=int, default=50)
    p.add_argument("--basis", default="explicitly provided count; not independently verified")
    p = sub.add_parser("init", help="new thread state; will not overwrite an existing state")
    p.add_argument("--state", type=Path, required=True)
    p.add_argument("--thread-id", required=True)
    p.add_argument("--count", type=int, default=0)
    p.add_argument("--limit", type=int, default=50)
    p.add_argument("--basis", default="")
    p = sub.add_parser("advance", help="one completed rally, idempotent with event ID")
    p.add_argument("--state", type=Path, required=True)
    p.add_argument("--thread-id", required=True)
    p.add_argument("--event-id", required=True)
    p = sub.add_parser("status", help="show externally stored counter")
    p.add_argument("--state", type=Path, required=True)
    p = sub.add_parser("unknown", help="mark uncertainty; do not fabricate a precise number")
    p.add_argument("--state", type=Path, required=True)
    p.add_argument("--thread-id", required=True)
    p.add_argument("--reason", required=True)
    p = sub.add_parser("reconcile", help="recount from actual transcript / user-provided basis")
    p.add_argument("--state", type=Path, required=True)
    p.add_argument("--thread-id", required=True)
    p.add_argument("--count", type=int, required=True)
    p.add_argument("--basis", required=True)
    args = parser.parse_args(argv)
    try:
        if args.command == "assess":
            out = report(args.count, args.limit, basis=args.basis)
        elif args.command == "init":
            out = init_state(args.state, args.thread_id, args.count, args.basis, args.limit)
        elif args.command == "advance":
            out = advance(args.state, args.thread_id, args.event_id)
        elif args.command == "status":
            state = _read_state(args.state)
            out = report(state["count"], state["limit"], basis=state["basis"], thread_id=state["thread_id"])
            out["last_known_count"] = state.get("last_known_count")
        elif args.command == "unknown":
            out = unknown(args.state, args.thread_id, args.reason)
        else:
            out = reconcile(args.state, args.thread_id, args.count, args.basis)
        print(json.dumps(out, ensure_ascii=False, sort_keys=True, indent=2))
        return 0
    except (CounterError, OSError) as exc:
        print(json.dumps({"status": "STOP", "error": str(exc)}, ensure_ascii=False), file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
