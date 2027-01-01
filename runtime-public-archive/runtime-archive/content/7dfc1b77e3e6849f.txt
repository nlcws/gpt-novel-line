export const PROSE_STRUCTURE_OBSERVER_ID = "PW90_PROSE_STRUCTURE_OBSERVER_v004";
export const PROSE_STRUCTURE_AUDIT_MIN_CHARS = 1200;

const normalizeNewlines = (text) => String(text ?? "").replace(/\r\n?/g, "\n");
const charCount = (text) => Array.from(String(text ?? "").replace(/\s/gu, "")).length;
const round = (value) => Number.isFinite(value) ? Number(value.toFixed(4)) : 0;
const ratio = (part, whole) => whole > 0 ? part / whole : 0;

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function isMarkdownStructuralLine(line = "") {
  const s = line.trim();
  return /^#{1,6}\s+\S/u.test(s)
    || /^([-*_])(?:\s*\1){2,}\s*$/u.test(s)
    || /^```/u.test(s)
    || /^~~~+/u.test(s)
    || /^(?:[-+*]|\d+[.)])\s+\S/u.test(s)
    || /^>\s?/u.test(s);
}

function isDialogueOnlyParagraph(paragraph = "") {
  const s = paragraph.trim();
  return /^[「『“"][\s\S]*[」』”"](?:[。！？!?])?$/u.test(s);
}

function splitParagraphs(lines) {
  const paragraphs = [];
  let current = [];
  let inFence = false;
  const flush = () => {
    if (current.length) paragraphs.push(current.join("\n").trim());
    current = [];
  };
  for (const line of lines) {
    const trimmed = line.trim();
    if (/^(?:```|~~~)/u.test(trimmed)) {
      flush();
      inFence = !inFence;
      continue;
    }
    if (inFence || isMarkdownStructuralLine(line) || trimmed === "") {
      flush();
      continue;
    }
    current.push(trimmed);
  }
  flush();
  return paragraphs.filter(Boolean);
}

function collectAuditableLineIndices(lines) {
  const indices = [];
  let inFence = false;
  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i].trim();
    if (/^(?:```|~~~)/u.test(trimmed)) {
      inFence = !inFence;
      continue;
    }
    if (inFence || trimmed === "" || isMarkdownStructuralLine(lines[i])) continue;
    indices.push(i);
  }
  return indices;
}

function splitSentenceLengths(text = "") {
  const chunks = String(text).match(/[^。！？!?]+(?:[。！？!?]+|$)/gu) ?? [];
  return chunks.map((s) => charCount(s)).filter((n) => n > 0);
}

function narrativeSentenceProfiles(paragraphs) {
  return paragraphs
    .filter((p) => !isDialogueOnlyParagraph(p))
    .map((paragraph) => {
      const lengths = splitSentenceLengths(paragraph);
      return {
        paragraphChars: charCount(paragraph),
        sentenceLengths: lengths,
        sentenceCount: lengths.length,
        medianSentenceChars: median(lengths),
        shortSentenceRatio24: ratio(lengths.filter((n) => n <= 24).length, lengths.length)
      };
    });
}

function maxShortSentenceRun(lengths, maxChars = 16) {
  let run = 0;
  let max = 0;
  for (const len of lengths) {
    if (len <= maxChars) {
      run += 1;
      if (run > max) max = run;
    } else {
      run = 0;
    }
  }
  return max;
}


const BARE_SPEECH_VERBS = Object.freeze([
  "言う", "言った", "答える", "答えた", "続ける", "続けた", "返す", "返した",
  "尋ねる", "尋ねた", "聞く", "聞いた", "応じる", "応じた", "付け加える", "付け加えた",
  "言い足す", "言い足した"
]);

function escapeRegex(text = "") {
  return String(text).replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}

function observeBareSpeechTagDialogueSplits(text = "") {
  const source = String(text ?? "");
  const verbPattern = BARE_SPEECH_VERBS.map(escapeRegex).join("|");
  // Strictly bare attribution only. A physical action, expression, observation, or adverbial modifier
  // makes the middle clause fail this pattern and therefore remain allowed.
  const bridgeRe = new RegExp(
    `「[^」\\n]{1,320}」\\s*(?<speaker>[^\\s「」。、！？!?]{1,24})(?:が|は)(?<verb>${verbPattern})。\\s*「`,
    "gu"
  );
  const standaloneRe = new RegExp(
    `^\\s*(?<speaker>[^\\s「」。、！？!?]{1,24})(?:が|は)(?<verb>${verbPattern})。\\s*$`,
    "u"
  );
  const bridgeMatches = [...source.matchAll(bridgeRe)];
  const lines = normalizeNewlines(source).split("\\n");
  let standaloneBareAttributionCount = 0;
  for (let i = 1; i < lines.length; i += 1) {
    if (!standaloneRe.test(lines[i])) continue;
    if (/「[^」]*」(?:[。！？!?])?\\s*$/u.test(lines[i - 1].trim())) standaloneBareAttributionCount += 1;
  }
  const dialogueOpenCount = (source.match(/「/gu) ?? []).length;
  const bareSpeechTagBridgeCount = bridgeMatches.length;
  return {
    dialogueOpenCount,
    bareSpeechTagBridgeCount,
    bareSpeechTagBridgeRatePer100Dialogue: dialogueOpenCount > 0 ? bareSpeechTagBridgeCount * 100 / dialogueOpenCount : 0,
    standaloneBareAttributionCount,
    examples: bridgeMatches.slice(0, 5).map((m) => String(m[0]).replace(/\\s+/gu, " ").slice(0, 180))
  };
}


function observeShortBeatIndependence(text = "") {
  const source = normalizeNewlines(String(text ?? ""));
  // A short completed narrative beat immediately before dialogue is not forbidden.
  // We only observe repeated dependence on this construction across the text.
  const candidateRe = /(?:^|\n|。)(?<beat>[^「」\n]{1,24}。)\s*「/gu;
  const bareVerbTailRe = new RegExp(`(?:${BARE_SPEECH_VERBS.map(escapeRegex).join("|")})。$`, "u");
  const candidates = [];
  for (const match of source.matchAll(candidateRe)) {
    const beat = String(match.groups?.beat ?? "").trim();
    if (!beat || bareVerbTailRe.test(beat)) continue;
    candidates.push(beat);
  }
  const dialogueOpenCount = (source.match(/「/gu) ?? []).length;
  const shortBeatCount = candidates.length;
  const shortBeatChars = candidates.map((beat) => charCount(beat));
  return {
    dialogueOpenCount,
    shortBeatCount,
    shortBeatRatePer100Dialogue: dialogueOpenCount > 0 ? shortBeatCount * 100 / dialogueOpenCount : 0,
    medianShortBeatChars: median(shortBeatChars),
    examples: candidates.slice(0, 8)
  };
}

export function observeProseStructure(text) {
  if (typeof text !== "string") {
    return Object.freeze({
      observerId: PROSE_STRUCTURE_OBSERVER_ID,
      audited: false,
      failures: Object.freeze([{ code: "PROSE_STRUCTURE_TEXT_REQUIRED", path: "output.text" }])
    });
  }

  const normalized = normalizeNewlines(text);
  const bodyChars = charCount(normalized.replace(/\n/gu, ""));
  const lines = normalized.split("\n");
  const auditableIndices = collectAuditableLineIndices(lines);
  const paragraphs = splitParagraphs(lines);
  const paragraphChars = paragraphs.map((p) => charCount(p));
  const shortParagraphCount = paragraphChars.filter((n) => n <= 24).length;
  const narrativeParagraphs = paragraphs.filter((p) => !isDialogueOnlyParagraph(p));
  const narrativeChars = narrativeParagraphs.map((p) => charCount(p));
  const narrativeMicroParagraphCount = narrativeChars.filter((n) => n <= 30).length;
  const sentenceProfiles = narrativeSentenceProfiles(paragraphs);
  const sentenceLengths = sentenceProfiles.flatMap((p) => p.sentenceLengths);

  let isolatedContentLineCount = 0;
  for (const index of auditableIndices) {
    const prevBoundary = index === 0 || lines[index - 1].trim() === "" || isMarkdownStructuralLine(lines[index - 1]);
    const nextBoundary = index === lines.length - 1 || lines[index + 1].trim() === "" || isMarkdownStructuralLine(lines[index + 1]);
    if (prevBoundary && nextBoundary) isolatedContentLineCount += 1;
  }

  const paragraphRatePer1000 = bodyChars > 0 ? paragraphs.length * 1000 / bodyChars : 0;
  const shortParagraphRatio = ratio(shortParagraphCount, paragraphs.length);
  const isolatedContentLineRatio = ratio(isolatedContentLineCount, auditableIndices.length);
  const narrativeMicroParagraphRatio = ratio(narrativeMicroParagraphCount, narrativeParagraphs.length);
  const medianParagraphChars = median(paragraphChars);
  const medianSentenceChars = median(sentenceLengths);
  const shortSentenceRunMax = maxShortSentenceRun(sentenceLengths);
  const shortSentenceRatio24 = ratio(sentenceLengths.filter((n) => n <= 24).length, sentenceLengths.length);
  const periodRatePer1000 = bodyChars > 0 ? (normalized.match(/。/gu) ?? []).length * 1000 / bodyChars : 0;
  const dialogueContinuity = observeBareSpeechTagDialogueSplits(normalized);
  const shortBeatIndependence = observeShortBeatIndependence(normalized);

  // v002: detect the opposite failure mode from paragraph fragmentation:
  // paragraph boundaries are suppressed, but the paragraph interior remains a chain of short complete sentences.
  // These thresholds are anomaly guards, not prose targets.
  const longMultiSentenceProfiles = sentenceProfiles.filter((p) => p.paragraphChars >= 120 && p.sentenceCount >= 6);
  const packedMicroSentenceProfiles = longMultiSentenceProfiles.filter((p) => p.medianSentenceChars <= 24 && p.shortSentenceRatio24 >= 0.55);
  const packedMicroSentenceParagraphRatio = ratio(packedMicroSentenceProfiles.length, longMultiSentenceProfiles.length);

  const thinnessSignals = [];
  if (paragraphs.length >= 20 && paragraphRatePer1000 >= 30 && shortParagraphRatio >= 0.62 && medianParagraphChars <= 28) {
    thinnessSignals.push("PARAGRAPH_FRAGMENTATION");
  }
  if (auditableIndices.length >= 30 && isolatedContentLineRatio >= 0.72) {
    thinnessSignals.push("ISOLATED_LINEBREAK_FRAGMENTATION");
  }
  if (narrativeParagraphs.length >= 15 && narrativeMicroParagraphRatio >= 0.70) {
    thinnessSignals.push("NARRATIVE_MICRO_PARAGRAPH_FRAGMENTATION");
  }
  if (sentenceLengths.length >= 40 && medianSentenceChars <= 20 && shortSentenceRunMax >= 6) {
    thinnessSignals.push("MICRO_SENTENCE_BURST");
  }
  if (sentenceLengths.length >= 80 && medianSentenceChars <= 24 && shortSentenceRatio24 >= 0.55 && periodRatePer1000 >= 26) {
    thinnessSignals.push("PERIOD_DENSE_SENTENCE_FRAGMENTATION");
  }
  if (longMultiSentenceProfiles.length >= 8 && packedMicroSentenceProfiles.length >= 6 && packedMicroSentenceParagraphRatio >= 0.45) {
    thinnessSignals.push("LONG_PARAGRAPH_MICRO_SENTENCE_PACKING");
  }

  const dialogueSignals = [];
  if (dialogueContinuity.bareSpeechTagBridgeCount >= 3 && dialogueContinuity.bareSpeechTagBridgeRatePer100Dialogue >= 3) {
    dialogueSignals.push("BARE_SPEECH_TAG_DIALOGUE_SPLIT");
  }

  const shortBeatSignals = [];
  if (shortBeatIndependence.shortBeatCount >= 12
    && shortBeatIndependence.shortBeatRatePer100Dialogue >= 15
    && shortBeatIndependence.medianShortBeatChars <= 20) {
    shortBeatSignals.push("UNSUPPORTED_SHORT_BEAT_BEFORE_DIALOGUE_OVERUSE");
  }

  const audited = bodyChars >= PROSE_STRUCTURE_AUDIT_MIN_CHARS;
  const failures = [];
  if (audited && thinnessSignals.length >= 2) {
    failures.push({
      code: "GROUND_PROSE_THINNESS_OBSERVED",
      path: "output.text",
      detail: {
        observerId: PROSE_STRUCTURE_OBSERVER_ID,
        triggeredSignals: [...thinnessSignals],
        bodyChars,
        paragraphCount: paragraphs.length,
        paragraphRatePer1000: round(paragraphRatePer1000),
        shortParagraphRatio: round(shortParagraphRatio),
        medianParagraphChars: round(medianParagraphChars),
        contentLineCount: auditableIndices.length,
        isolatedContentLineRatio: round(isolatedContentLineRatio),
        narrativeParagraphCount: narrativeParagraphs.length,
        narrativeMicroParagraphRatio: round(narrativeMicroParagraphRatio),
        sentenceCount: sentenceLengths.length,
        medianSentenceChars: round(medianSentenceChars),
        shortSentenceRatio24: round(shortSentenceRatio24),
        shortSentenceRunMax,
        periodRatePer1000: round(periodRatePer1000),
        longMultiSentenceParagraphCount: longMultiSentenceProfiles.length,
        packedMicroSentenceParagraphCount: packedMicroSentenceProfiles.length,
        packedMicroSentenceParagraphRatio: round(packedMicroSentenceParagraphRatio)
      }
    });
  }

  if (audited && dialogueSignals.includes("BARE_SPEECH_TAG_DIALOGUE_SPLIT")) {
    failures.push({
      code: "DIALOGUE_CONTINUITY_BARE_SPEECH_TAG_SPLIT_OBSERVED",
      path: "output.text",
      detail: {
        observerId: PROSE_STRUCTURE_OBSERVER_ID,
        dialogueOpenCount: dialogueContinuity.dialogueOpenCount,
        bareSpeechTagBridgeCount: dialogueContinuity.bareSpeechTagBridgeCount,
        bareSpeechTagBridgeRatePer100Dialogue: round(dialogueContinuity.bareSpeechTagBridgeRatePer100Dialogue),
        standaloneBareAttributionCount: dialogueContinuity.standaloneBareAttributionCount,
        examples: [...dialogueContinuity.examples]
      }
    });
  }

  if (audited && shortBeatSignals.includes("UNSUPPORTED_SHORT_BEAT_BEFORE_DIALOGUE_OVERUSE")) {
    failures.push({
      code: "SHORT_BEAT_INDEPENDENCE_OVERUSE_OBSERVED",
      path: "output.text",
      detail: {
        observerId: PROSE_STRUCTURE_OBSERVER_ID,
        dialogueOpenCount: shortBeatIndependence.dialogueOpenCount,
        shortBeatCount: shortBeatIndependence.shortBeatCount,
        shortBeatRatePer100Dialogue: round(shortBeatIndependence.shortBeatRatePer100Dialogue),
        medianShortBeatChars: round(shortBeatIndependence.medianShortBeatChars),
        examples: [...shortBeatIndependence.examples]
      }
    });
  }

  return Object.freeze({
    observerId: PROSE_STRUCTURE_OBSERVER_ID,
    audited,
    failures: Object.freeze(failures),
    metrics: Object.freeze({
      bodyChars,
      paragraphCount: paragraphs.length,
      paragraphRatePer1000: round(paragraphRatePer1000),
      shortParagraphRatio: round(shortParagraphRatio),
      medianParagraphChars: round(medianParagraphChars),
      contentLineCount: auditableIndices.length,
      isolatedContentLineRatio: round(isolatedContentLineRatio),
      narrativeParagraphCount: narrativeParagraphs.length,
      narrativeMicroParagraphRatio: round(narrativeMicroParagraphRatio),
      sentenceCount: sentenceLengths.length,
      medianSentenceChars: round(medianSentenceChars),
      shortSentenceRatio24: round(shortSentenceRatio24),
      shortSentenceRunMax,
      periodRatePer1000: round(periodRatePer1000),
      longMultiSentenceParagraphCount: longMultiSentenceProfiles.length,
      packedMicroSentenceParagraphCount: packedMicroSentenceProfiles.length,
      packedMicroSentenceParagraphRatio: round(packedMicroSentenceParagraphRatio),
      dialogueOpenCount: dialogueContinuity.dialogueOpenCount,
      bareSpeechTagBridgeCount: dialogueContinuity.bareSpeechTagBridgeCount,
      bareSpeechTagBridgeRatePer100Dialogue: round(dialogueContinuity.bareSpeechTagBridgeRatePer100Dialogue),
      standaloneBareAttributionCount: dialogueContinuity.standaloneBareAttributionCount,
      shortBeatBeforeDialogueCount: shortBeatIndependence.shortBeatCount,
      shortBeatBeforeDialogueRatePer100Dialogue: round(shortBeatIndependence.shortBeatRatePer100Dialogue),
      medianShortBeatChars: round(shortBeatIndependence.medianShortBeatChars),
      triggeredSignals: Object.freeze([...thinnessSignals, ...dialogueSignals, ...shortBeatSignals])
    })
  });
}
