const PRIORITY = Object.freeze({ PASS: 0, USER_OVERRIDDEN: 1, STOP: 2 });

const PROJECT_STOP_MODULES = new Set([
  "SOURCE_POLICY",
  "PROJECT_CONTEXT_BOOTSTRAP",
  "R00_CURRENT_000C_DISPATCH_RESOLVE",
  "K01_PKDB_ACCESS_REQUEST",
  "K04_PROJECT_SHELF_READ_REQUEST",
  "PROJECT_SEARCH_WORKSPACE_BINDING",
  "PROJECT_SEARCH_DESIGN_STAGE_INTEGRITY",
  "PROJECT_SEARCH_GATEWAY_REQUEST",
  "PROJECT_SEARCH_GATEWAY_DELIVERY",
  "PROJECT_SEARCH_EXACT_SOURCE_SELECTION"
]);

const PROJECT_STOP_CODES = new Set([
  "PROJECT_CONTEXT_CONFLICT",
  "DS90_CURRENT_G_GATE_UNVERIFIED",
  "DS90_COMMON_CONTROL_UNVERIFIED",
  "DS90_RUNTIME_DISPATCH_UNVERIFIED",
  "DS90_PKDB_DEPENDENCY_UNVERIFIED",
  "DS90_PKDB_SNAPSHOT_UNAVAILABLE",
  "DS90_PORTABLE_ORIGIN_5000_UNREAD",
  "PROJECT_SEARCH_MOUNT_CONTEXT_REQUIRED",
  "PROJECT_SEARCH_EXACT_LOOKUP_REQUIRED",
  "PROJECT_SEARCH_NO_EXACT_SOURCE",
  "PROJECT_SEARCH_VERIFY_SCOPE_TOO_LARGE",
  "PROJECT_SEARCH_SCOPE_PROOF_REQUIRED",
  "PROJECT_SEARCH_SCOPE_MISMATCH",
  "PROJECT_SEARCH_TEXT_COVERAGE_REQUIRED"
]);

function isProjectScopedStop(stages, remainingIssues, coreState) {
  if (coreState === "PROJECT_STOP") return true;
  if (remainingIssues.some((item) => PROJECT_STOP_CODES.has(item?.code) || PROJECT_STOP_MODULES.has(item?.moduleId))) return true;
  return stages.some((stage) => stage?.decision === "STOP" && PROJECT_STOP_MODULES.has(stage?.moduleId));
}

function strongest(stages) {
  return stages.reduce((current, stage) => {
    const next = stage?.decision ?? "PASS";
    return PRIORITY[next] > PRIORITY[current] ? next : current;
  }, "PASS");
}

export function decideTerminal({ stages, remainingIssues, consumedOverrides, hostAction, coreState }) {
  if (hostAction != null) {
    return Object.freeze({
      terminal: false,
      decision: null,
      state: "WAITING_FOR_HOST",
      coreState
    });
  }
  const rawDecision = strongest(stages);
  const decision = remainingIssues.length > 0
    ? "STOP"
    : rawDecision === "STOP" && consumedOverrides.length > 0
      ? "USER_OVERRIDDEN"
      : rawDecision;
  const state = decision === "STOP"
    ? isProjectScopedStop(stages, remainingIssues, coreState) ? "PROJECT_STOP" : "FACTORY_STOP"
    : coreState;
  return Object.freeze({ terminal: true, decision, state, coreState });
}
