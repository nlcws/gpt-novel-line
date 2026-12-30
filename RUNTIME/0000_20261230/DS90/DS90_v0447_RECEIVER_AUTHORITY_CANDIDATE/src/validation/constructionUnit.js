/** DS90 v0406: episode-sized construction unit review.
 * These checks establish traceable construction, not literary quality or a
 * promise of body length. No genre, character, project, or hard scene count.
 */
const isText = (v) => typeof v === "string" && v.trim().length > 0;
const invalid = (code, path, message) => ({ code, path, message, severity: "STOP" });
const USAGES = new Set(["ON_PAGE", "OFF_PAGE_CAUSAL", "DEFERRED_ACTIVE"]);

export const CONSTRUCTION_UNIT_POLICY = Object.freeze({
  standard: "v0406",
  appliesTo: "NEW_STORY_OR_EXPLICIT_OPT_IN",
  guidelineCapacityRatio: 1.25,
  expansionCoefficient: 0.8,
  defaultDesignBasisChars: 20000,
  designOnly: true,
  guidelineIsHardMinimum: false,
  fixedSceneCount: null,
  fixedBodyLength: null,
  reuseMaterialWithoutShowingIt: true,
  legacyCardsRequireMigration: false
});

export function requiresConstructionUnit(obj = {}) {
  return obj.designGeneration === "NEW" ||
    obj.constructionStandard === "v0406" ||
    obj.constructionUnit != null;
}

function hasUniqueIds(entries) {
  return new Set(entries.map((x) => x?.id)).size === entries.length;
}
function requiredText(obj, prop, base, issues) {
  if (!isText(obj?.[prop])) issues.push(invalid("CU_FIELD_MISSING", `${base}.${prop}`, "施工単位の根拠・因果欄が未記入です"));
}
function nonemptyStringArray(obj, prop, base, issues) {
  if (!Array.isArray(obj?.[prop]) || obj[prop].length === 0 || !obj[prop].every(isText)) {
    issues.push(invalid("CU_LIST_MISSING", `${base}.${prop}`, "施工単位には実体のあるID/参照の一覧が必要です"));
  }
}

export function validateConstructionUnit(card = {}, path = "card") {
  if (!requiresConstructionUnit(card)) return { issues: [], output: { applicability: "LEGACY_UNCHANGED" } };
  const issues = [];
  const c = card.constructionUnit;
  if (c == null || typeof c !== "object" || Array.isArray(c)) {
    return { issues: [invalid("CU_NEW_DESIGN_MISSING", `${path}.constructionUnit`, "新規の話設計には施工単位の明示が必要です")], output: null };
  }
  if (c.standard !== "v0406") issues.push(invalid("CU_STANDARD_INVALID", `${path}.constructionUnit.standard`, "施工単位はv0406規格です"));
  const base = `${path}.constructionUnit`;
  for (const field of ["parentArc", "episodeQuestion", "divisionReason", "episodeClosure", "entryState", "exitState", "capacityBasis"]) {
    requiredText(c, field, base, issues);
  }
  // Coherent work unit: scene events must provide friction, a choice and an
  // observable consequence. Scene quantity itself is never a success metric.
  const scenes = c.scenes;
  if (!Array.isArray(scenes) || scenes.length === 0) {
    issues.push(invalid("CU_SCENES_MISSING", `${base}.scenes`, "場面の実体がありません"));
  } else {
    if (!hasUniqueIds(scenes)) issues.push(invalid("CU_SCENE_ID_DUPLICATE", `${base}.scenes`, "場面IDが重複しています"));
    scenes.forEach((scene, i) => {
      const loc = `${base}.scenes[${i}]`;
      for (const field of ["id", "entry", "friction", "choice", "consequence", "exit", "nextTransfer", "physicalContext", "heatDirection"]) {
        requiredText(scene, field, loc, issues);
      }
      nonemptyStringArray(scene, "threadIds", loc, issues);
      if (i > 0 && isText(scene?.entry) && isText(scenes[i - 1]?.exit) && scenes[i - 1].exit !== scene.entry) {
        issues.push(invalid("CU_SCENE_HANDOFF_DISCONNECTED", `${loc}.entry`, "前場面のexitと次場面のentryが接続していません"));
      }
    });
    if (isText(c.entryState) && isText(scenes[0]?.entry) && c.entryState !== scenes[0].entry) {
      issues.push(invalid("CU_EPISODE_ENTRANCE_DISCONNECTED", `${base}.entryState`, "話の入口と最初の場面が接続していません"));
    }
    if (isText(c.exitState) && isText(scenes.at(-1)?.exit) && c.exitState !== scenes.at(-1).exit) {
      issues.push(invalid("CU_EPISODE_EXIT_DISCONNECTED", `${base}.exitState`, "話の出口と最終場面が接続していません"));
    }
  }
  const threads = c.threads;
  if (!Array.isArray(threads) || threads.length === 0) {
    issues.push(invalid("CU_THREADS_MISSING", `${base}.threads`, "複合因果を組み立てるレーンがありません"));
  } else {
    if (!hasUniqueIds(threads)) issues.push(invalid("CU_THREAD_ID_DUPLICATE", `${base}.threads`, "レーンIDが重複しています"));
    const sceneIds = new Set(Array.isArray(scenes) ? scenes.map((x) => x?.id) : []);
    threads.forEach((thread, i) => {
      const loc = `${base}.threads[${i}]`;
      for (const field of ["id", "entryPressure", "actorChoice", "affectedParty", "consequence", "exitPressure"]) {
        requiredText(thread, field, loc, issues);
      }
      nonemptyStringArray(thread, "sceneIds", loc, issues);
      if (Array.isArray(thread?.sceneIds) && thread.sceneIds.some((id) => !sceneIds.has(id))) {
        issues.push(invalid("CU_THREAD_SCENE_UNRESOLVED", `${loc}.sceneIds`, "レーンが存在しない場面を参照しています"));
      }
    });
    const ids = new Set(threads.map((x) => x?.id));
    if (Array.isArray(scenes)) scenes.forEach((scene, i) => {
      if (Array.isArray(scene?.threadIds) && scene.threadIds.some((id) => !ids.has(id))) {
        issues.push(invalid("CU_SCENE_THREAD_UNRESOLVED", `${base}.scenes[${i}].threadIds`, "場面レーン参照が解決できません"));
      }
      if (Array.isArray(scene?.threadIds) && isText(scene?.id) && scene.threadIds.some((id) =>
          !threads.some((thread) => thread.id === id && Array.isArray(thread.sceneIds) && thread.sceneIds.includes(scene.id)))) {
        issues.push(invalid("CU_THREAD_SCENE_BINDING_MISMATCH", `${base}.scenes[${i}].threadIds`, "場面とレーンの相互参照が不一致です"));
      }
      if (isText(scene?.id) && !threads.some((thread) => Array.isArray(thread.sceneIds) && thread.sceneIds.includes(scene.id))) {
        issues.push(invalid("CU_SCENE_UNOWNED", `${base}.scenes[${i}].id`, "どの因果レーンにも属さない場面です"));
      }
    });
  }
  // A material is never optional waste. OFF_PAGE is valid only with a causal
  // account; DEFERRED means held as an active constraint, not forgotten.
  nonemptyStringArray(c, "materialScopeIds", base, issues);
  if (Array.isArray(c.materialScopeIds) && new Set(c.materialScopeIds).size !== c.materialScopeIds.length) {
    issues.push(invalid("CU_SCOPE_ID_DUPLICATE", `${base}.materialScopeIds`, "素材スコープに重複があります"));
  }
  if (!Array.isArray(c.materialUse) || c.materialUse.length === 0) {
    issues.push(invalid("CU_MATERIAL_LEDGER_MISSING", `${base}.materialUse`, "設計素材の使用台帳が必要です"));
  } else {
    if (!hasUniqueIds(c.materialUse)) issues.push(invalid("CU_MATERIAL_ID_DUPLICATE", `${base}.materialUse`, "素材IDの重複があります"));
    const scope = new Set(Array.isArray(c.materialScopeIds) ? c.materialScopeIds : []);
    const used = new Set(c.materialUse.map((x) => x?.id));
    for (const id of scope) if (!used.has(id)) issues.push(invalid("CU_MATERIAL_NOT_ACCOUNTED", `${base}.materialUse`, `素材が未処理です: ${id}`));
    c.materialUse.forEach((usage, i) => {
      const loc = `${base}.materialUse[${i}]`;
      requiredText(usage, "id", loc, issues);
      requiredText(usage, "effectEvidence", loc, issues);
      if (!USAGES.has(usage?.use)) issues.push(invalid("CU_MATERIAL_USAGE_INVALID", `${loc}.use`, "素材は本文明示・非明示の因果利用・保留中の有効制約で活かします"));
      if (isText(usage?.id) && !scope.has(usage.id)) issues.push(invalid("CU_MATERIAL_OUTSIDE_SCOPE", `${loc}.id`, "採用スコープにない素材です"));
    });
  }
  for (const field of ["worldConstraints", "characterConstraints", "layerBindings", "carryoverConditions"]) {
    nonemptyStringArray(c, field, base, issues);
  }
  // Ratio is a design allocation heuristic only. The code never certifies
  // true prose length or rejects naturally shorter/precision-built episodes.
  const requestedTarget = c.targetBodyChars;
  const target = Math.max(CONSTRUCTION_UNIT_POLICY.defaultDesignBasisChars,
    Number.isInteger(requestedTarget) && requestedTarget > 0 ? requestedTarget : 0);
  const capacity = c.estimatedConstructionCapacityChars;
  if (requestedTarget != null && (!Number.isInteger(requestedTarget) || requestedTarget <= 0)) issues.push(invalid("CU_TARGET_INVALID", `${base}.targetBodyChars`, "本文目安は任意の正整数です"));
  if (capacity != null && (!Number.isInteger(capacity) || capacity <= 0)) issues.push(invalid("CU_CAPACITY_INVALID", `${base}.estimatedConstructionCapacityChars`, "想定施工容量は任意の正整数です"));
  const ratio = Number.isInteger(target) && target > 0 && Number.isInteger(capacity) && capacity > 0 ? capacity / target : null;
  return {
    issues,
    output: {
      applicability: "NEW_CONSTRUCTION_V0406",
      scenes: Array.isArray(scenes) ? scenes.length : null,
      threads: Array.isArray(threads) ? threads.length : null,
      materialCount: Array.isArray(c.materialScopeIds) ? c.materialScopeIds.length : null,
      estimatedRatio: ratio,
      indicativeTarget: CONSTRUCTION_UNIT_POLICY.guidelineCapacityRatio,
      designOnly: true,
      expansionCoefficient: CONSTRUCTION_UNIT_POLICY.expansionCoefficient,
      indicativeSupplyChars: Math.ceil(target / CONSTRUCTION_UNIT_POLICY.expansionCoefficient),
      belowIndicativeTarget: ratio != null ? ratio < CONSTRUCTION_UNIT_POLICY.guidelineCapacityRatio : null,
      proseLengthValidated: false,
      storyQualityValidated: false
    }
  };
}

export function validateSeriesConstruction(pack = {}) {
  if (!requiresConstructionUnit(pack) && !Array.isArray(pack?.episodes)) return { issues: [], output: null };
  const active = pack.designGeneration === "NEW" || pack.constructionStandard === "v0406" ||
    (pack.episodes ?? []).some((episode) => requiresConstructionUnit(episode));
  if (!active) return { issues: [], output: { applicability: "LEGACY_UNCHANGED" } };
  const issues = [];
  const episodes = Array.isArray(pack.episodes) ? pack.episodes : [];
  const reviews = [];
  episodes.forEach((episode, i) => {
    const { issues: episodeIssues, output } = validateConstructionUnit({ ...episode, designGeneration: "NEW" }, `episodePack.episodes[${i}]`);
    issues.push(...episodeIssues);
    reviews.push({ episodeId: episode.id, ...output });
    if (i && isText(episodes[i - 1]?.constructionUnit?.exitState) && isText(episode?.constructionUnit?.entryState) &&
        episodes[i - 1].constructionUnit.exitState !== episode.constructionUnit.entryState) {
      issues.push(invalid("CU_SERIES_HANDOFF_DISCONNECTED", `episodePack.episodes[${i}]`, "話をまたぐ入口・出口が不一致です"));
    }
  });
  if (!isText(pack.seriesClosure)) issues.push(invalid("CU_SERIES_CLOSURE_MISSING", "episodePack.seriesClosure", "作品全体の閉じを明示してください"));
  if (episodes.length && isText(pack.seriesClosure) && episodes.at(-1)?.constructionUnit?.exitState !== pack.seriesClosure) {
    issues.push(invalid("CU_SERIES_CLOSURE_DISCONNECTED", "episodePack.seriesClosure", "最終話の出口が全体終点と一致しません"));
  }
  return { issues, output: { applicability: "NEW_SERIES_V0406", episodeReviews: reviews, proseLengthValidated: false } };
}
