export const DS90_START_GATE = Object.freeze({
  markdownPath: "000_C/00_READ_FIRST/DS90_START_GATE.md",
  machinePath: "000_C/00_READ_FIRST/DS90_START_GATE.json",
  gateVersion: "DS90_START_GATE_v001",
  commonGateVersion: "DS90_START_GATE_v002",
  commonDispatchId: "COMMON_C_DIRECT_RUNTIME_DISPATCH",
  dispatchPath: "000_C/00_READ_FIRST/RUNTIME_DIRECT_DISPATCH.json",
  accessDependency: "PKDB_ACCESS_SKILL",
  materializeDependency: "PKDB_SOURCE_MATERIALIZE_SKILL"
});

const issue = (code, path, message) => ({ code, path, message, severity: "STOP" });

export function validateKnowledgeBootstrap(input) {
  if (input?.externalContext?.present !== true) return { issues: [] };
  const ctx = input?.knowledgeContext ?? {};
  const issues = [];
  const gate = ctx.startGate ?? {};
  const dispatch = ctx.dispatch ?? {};
  const common = dispatch.id === DS90_START_GATE.commonDispatchId;
  if (common) {
    const current = ctx.currentG ?? {};
    const hex = /^[a-f0-9]{64}$/i;
    const safeMember = typeof gate.member === "string" && !gate.member.startsWith("/") && !gate.member.includes("\\") && !gate.member.split("/").includes("..") && /(?:^|\/)00_START\/DS90_START_GATE\.json$/.test(gate.member);
    if (typeof ctx.projectId !== "string" || !ctx.projectId.trim() || current.projectId !== ctx.projectId || current.runtimeId !== "DS90" || current.role !== "G" || current.verified !== true || !hex.test(current.sha256 ?? "") || typeof current.archive !== "string" || !/^[^/\\:]+\.zip$/.test(current.archive) || !safeMember || gate.path !== `${current.archive}::${gate.member}` || gate.exists !== true || gate.read !== true || gate.markdownRead !== true || gate.sha256Verified !== true || !hex.test(gate.sha256 ?? "") || gate.projectId !== ctx.projectId || gate.runtimeId !== "DS90" || gate.version !== DS90_START_GATE.commonGateVersion) {
      issues.push(issue("DS90_CURRENT_G_GATE_UNVERIFIED", "knowledgeContext.startGate", "共通Cでは現行GのDS90 START GATE本文・JSON・Project/Runtime ID・実体SHAの照合が必要です。旧Cゲートで代替しません。"));
    }
    if (ctx.commonControl?.maintenanceRead !== true || ctx.commonControl?.resolutionPolicyRead !== true || ctx.commonControl?.manifestVerified !== true) {
      issues.push(issue("DS90_COMMON_CONTROL_UNVERIFIED", "knowledgeContext.commonControl", "現行共通Cの保守規約・解決規約・Manifestの照合が必要です"));
    }
  } else {
    if (gate.path !== DS90_START_GATE.machinePath || gate.exists !== true || gate.read !== true) {
      issues.push(issue("DS90_START_GATE_UNREAD", "knowledgeContext.startGate", "旧CのDS90 START GATE実読が必要です"));
    }
    if (gate.version !== DS90_START_GATE.gateVersion) {
      issues.push(issue("DS90_START_GATE_VERSION_UNVERIFIED", "knowledgeContext.startGate.version", "旧CのDS90 START GATE schemaを確認する必要があります"));
    }
  }
  if (dispatch.path !== DS90_START_GATE.dispatchPath || dispatch.exists !== true || dispatch.read !== true || dispatch.verified !== true) {
    issues.push(issue(
      "DS90_RUNTIME_DISPATCH_UNVERIFIED",
      "knowledgeContext.dispatch",
      `${DS90_START_GATE.dispatchPath}を実読し、resident path/SHAを検証する必要があります`
    ));
  }
  const deps = dispatch.dependencies ?? {};
  for (const dep of [DS90_START_GATE.accessDependency, DS90_START_GATE.materializeDependency, ...(common ? ["PKDB_CORE"] : [])]) {
    if (deps[dep]?.resolved !== true || deps[dep]?.sha256Verified !== true) {
      issues.push(issue(
        "DS90_PKDB_DEPENDENCY_UNVERIFIED",
        `knowledgeContext.dispatch.dependencies.${dep}`,
        `${dep}を000_C dispatchから解決しSHA照合する必要があります`
      ));
    }
  }
  const pkdb = ctx.pkdb ?? {};
  if (pkdb.mounted !== true || pkdb.validated !== true) {
    issues.push(issue(
      "DS90_PKDB_SNAPSHOT_UNAVAILABLE",
      "knowledgeContext.pkdb",
      "DS90 requires one mounted and validated PKDB snapshot, including origin-only ZERO START"
    ));
  }
  const origin = ctx.portableOrigin ?? {};
  if (origin.logicalId !== "LID-PORTABLE-5000-ORIGIN" || origin.lookupDelivered !== true ||
      origin.materialized !== true || origin.read !== true || origin.sha256Verified !== true) {
    issues.push(issue(
      "DS90_PORTABLE_ORIGIN_5000_UNREAD",
      "knowledgeContext.portableOrigin",
      "LID-PORTABLE-5000-ORIGIN must be resolved by ACTIVE logical-id lookup, materialized, SHA-verified, and actually read before DS90 work"
    ));
  }
  return { issues };
}
