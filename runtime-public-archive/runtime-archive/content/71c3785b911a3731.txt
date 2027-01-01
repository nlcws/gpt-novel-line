import { archiveModule } from "../modules/archive.js";
import { cardModule } from "../modules/card.js";
import { cardTestModule } from "../modules/cardTest.js";
import { checkModule } from "../modules/check.js";
import { coreModule } from "../modules/core.js";
import { endLogModule } from "../modules/endLog.js";
import { episodePackModule } from "../modules/episodePack.js";
import { logModule } from "../modules/log.js";
import { tagSearchModule } from "../modules/tagSearch.js";
import { packCutoutModule } from "../modules/packCutout.js";
import { specialistHandoffModule } from "../modules/specialistHandoff.js";
import { specialistDispatchModule } from "../modules/specialistDispatch.js";
import { mountTransferBackpackModule } from "../modules/mountTransferBackpackAdapter.js";
import {
  singleEpisodeProfileGate,
  validateEpisodeProfileGate,
  validateRowAlignment
} from "../profiles/singleEpisodeProfileGate.js";
import { evaluateRules } from "./rule.js";

export const MODULES = Object.freeze({
  CORE: coreModule,
  CHECK: checkModule,
  TAG_SEARCH: tagSearchModule,
  CARD: cardModule,
  CARD_TEST: cardTestModule,
  LOG: logModule,
  MOUNT_TRANSFER: mountTransferBackpackModule,
  ARCHIVE: archiveModule,
  END_LOG: endLogModule
  ,
  SINGLE_EPISODE_PROFILE_GATE: singleEpisodeProfileGate,
  EPISODE_PACK: episodePackModule,
  PACK_CUTOUT: packCutoutModule,
  SPECIALIST_HANDOFF: specialistHandoffModule,
  SPECIALIST_DISPATCH: specialistDispatchModule
});

export const READ_ORDER = Object.freeze([
  "START_HERE.js",
  "assets/runtime_control/DS90_V0445_LINE_RESPONSIBILITY_LOCK.md",
  "assets/runtime_control/NOVEL_LINE_HANDOFF_CONTRACT_v001.md",
  "src/runtime/mental-runtime.js",
  "src/runtime/types.js",
  "src/runtime/rule.js",
  "src/runtime/operation-plan.js",
  "src/runtime/session.js",
  "src/runtime/runner.js",
  "src/runtime/terminal-authority.js",
  "src/runtime/report-policy.js",
  "src/runtime/turn-gate.js",
  "src/skills/registry.js",
  "src/adapters/pkdbHostAdapter.js",
  "src/skills/pkdbRead.js",
  "src/skills/projectSearch.js",
  "src/skills/projectSearchStage.js",
  "assets/runtime_control/DS90_V0427_PROJECT_SEARCH_STAGE_BRIDGE_LOCK.md",
  "assets/runtime_control/DS90_V0428_PROJECT_SEARCH_WORKSPACE_LOCK.md",
  "assets/runtime_control/DS90_V0429_DESIGN_WORKSPACE_LIFECYCLE_LOCK.md",
  "assets/runtime_control/DS90_V0420_PROJECT_SEARCH_K0_UNIFICATION_LOCK.md",
  "assets/runtime_control/DS90_RUNTIME_PHILOSOPHY_AND_OPERATIONAL_PRINCIPLES_v002.md",
  "src/validation/pkdbTagBinding.js",
  "assets/runtime_control/DS90_V0419_DESIGN_USAGE_RETRIEVAL_LOCK.md",
  "assets/runtime_control/DS90_V0418_DESIGN_KNOWLEDGE_INDEX_LOCK.md",
  "src/validation/upstreamTagInheritance.js",
  "assets/runtime_control/DS90_V0407_PKDB_SEARCH_AND_TAG_LINK_LOCK.md",
  "assets/runtime_control/DS90_V0407_PKDB_SEARCH_AND_TAG_LINK_MACHINE.json",
  "src/skills/shelfRead.js",
  "src/indexing/searchEngine.js",
  "src/indexing/validator.js",
  "src/skills/pkdbInput.js",
  "src/skills/specialistDispatch.js",
  "src/validation/convergence.js",
  "src/validation/constructionUnit.js",
  "src/assets.js",
  "src/knowledgeBootstrap.js",
  "src/profiles/narrationBase.js",
  "src/modules/core.js",
  "src/runtime/program.js",
  "src/loading/manifest.js",
  "every file returned by requiredReads(operation)",
  "requested module only",
  "src/modules/endLog.js"
]);

export function runModule(moduleId, input) {
  const module = MODULES[moduleId];
  if (module == null) {
    return { decision: "STOP", moduleId, issues: [{ decision: "STOP", message: "未知のmodule" }] };
  }
  const issues = evaluateRules(module.rules, input);
  let moduleOutput = null;
  if (moduleId === "SINGLE_EPISODE_PROFILE_GATE") {
    issues.push(...validateRowAlignment(input));
    issues.push(...validateEpisodeProfileGate(input).issues.map((entry) => ({
      ruleId: entry.code,
      decision: entry.severity,
      field: entry.path,
      message: entry.message
    })));
  }
  if (typeof module.validate === "function") {
    const validated = module.validate(input);
    issues.push(...validated.issues.map((entry) => ({
      ruleId: entry.code,
      decision: entry.severity ?? "STOP",
      field: entry.path,
      message: entry.message
    })));
    moduleOutput = validated.output ?? null;
    if (validated.invocation != null) {
      return {
        decision: issues.length > 0 ? "STOP" : "PASS",
        moduleId,
        issues,
        invocation: validated.invocation,
        completionState: validated.completionState,
        activationState: validated.activationState ?? null,
        materialState: validated.materialState ?? null,
        ...(moduleOutput != null ? { moduleOutput } : {})
      };
    }
  }
  const decision = issues.length > 0 ? "STOP" : "PASS";
  return {
    decision, moduleId, issues,
    ...(moduleOutput != null ? { moduleOutput } : {})
  };
}

export function resolveCoreState(input) {
  return MODULES.CORE.transition(input);
}
