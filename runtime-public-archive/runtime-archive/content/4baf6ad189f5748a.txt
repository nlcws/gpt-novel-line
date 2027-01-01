import test from "node:test";
import assert from "node:assert/strict";
import { observeNormalFullburnBody, observeSecondDraftBody } from "../src/body-char-observer.js";
import { observeProseStructure } from "../src/prose-structure-observer.js";
import { SECOND_DRAFT_BODY_HEAD_DIRECTIVE, validateSecondDraftPostText } from "../src/second-draft-branch-lock.js";
import { validateFullPowerPostTextGate, REQUIRED_FULL_POWER_POSTTEXT_FLAGS } from "../src/full-power-write-lock.js";

const baseFullGate = () => ({
  flags:Object.fromEntries(REQUIRED_FULL_POWER_POSTTEXT_FLAGS.map((f)=>[f,true])), quarantineIfThin:true,
  sceneExecution:[{sceneId:"SCENE_01",recoveredConditionIds:["REQ"],concreteWorkRecovered:["a","b","c","d"],conditionPropagationRecovered:["a","b","c"],bodyEvidence:"observed body"}], thinnessAudit:{underlengthReason:"under15k_full_burn_proven_no_remaining_material",omissionDetected:false,substitutionDetected:false,escapeDetected:false,genericFlatteningDetected:false,userWouldNeedToPointOutThinness:false,selfRewriteRequired:false,finalDensityDecision:"full burn"},
  textScaleAudit:{episodeScaleStandard:"15K",ds90PackTreatedAs15kMaterial:true,externalAverageComparisonUsed:false,readableFiveKCompletionAccepted:false,conditionsLeftAsChecklistOnly:false,unresolvedNaturalExpansionRemaining:false,actualCharCount:999999,fullBurnDecision:"full burn",under15kFullBurnProof:"all material burned"}
});
const emptyPre = { fullPowerWritePlan:[{sceneId:"SCENE_01"}] };
const secondGate = () => ({secondDraftBranch:"ACTIVE",inputBasis:"PACK_PLUS_BODY_TEXT",bodyTextRole:"EXISTING_DRAFT_TO_EXPAND",packReread:"PASS",bodyHeadDirective:"PASS",actualBodyCharCount:999999,expandedScenes:["SCENE"],newlyRecoveredPackConditions:[],stillThinRisk:false,lengthPaddingDetected:false,finalDecision:"SUCCESS_CANDIDATE_AFTER_SECOND_DRAFT_EXPANSION"});

test("normal 14999 chars with full-burn proof is not rejected by a hard 15K floor",()=>{
  const gate=baseFullGate();
  const failures=validateFullPowerPostTextGate({preWriteResult:emptyPre,gate,bodyText:"あ".repeat(14999)});
  assert.deepEqual(failures,[]);
});

test("normal 14999 chars without proof fails the proof path, not a hard floor",()=>{
  const gate=baseFullGate(); gate.textScaleAudit.under15kFullBurnProof="";
  const failures=validateFullPowerPostTextGate({preWriteResult:emptyPre,gate,bodyText:"あ".repeat(14999)});
  assert.ok(failures.some((x)=>x.code==="EPISODE_15K_UNDER15K_FULL_BURN_PROOF_REQUIRED"));
  assert.equal(failures.some((x)=>x.code==="SECOND_DRAFT_BODY_UNDER_15K"),false);
});

test("claimed normal actualCharCount cannot hide a 5000-char observed body",()=>{
  const gate=baseFullGate(); gate.textScaleAudit.actualCharCount=15000; gate.textScaleAudit.under15kFullBurnProof="";
  const failures=validateFullPowerPostTextGate({preWriteResult:emptyPre,gate,bodyText:"あ".repeat(5000)});
  const hit=failures.find((x)=>x.code==="EPISODE_15K_UNDER15K_FULL_BURN_PROOF_REQUIRED");
  assert.equal(hit.detail.observedBodyCharCount,5000);
});

test("normal 15000+ remains subject to thinness and convergence gates",()=>{
  const gate=baseFullGate(); gate.thinnessAudit.genericFlatteningDetected=true;
  const failures=validateFullPowerPostTextGate({preWriteResult:emptyPre,gate,bodyText:"あ".repeat(15000)});
  assert.ok(failures.some((x)=>x.code==="FULL_POWER_THINNESS_AUDIT_FAILED"));
});

test("second draft observed 14999 enters full-burn proof path rather than hard-floor failure",()=>{
  const text=`${SECOND_DRAFT_BODY_HEAD_DIRECTIVE}\n# 第1話　題\n${"あ".repeat(14999)}`;
  const failures=validateSecondDraftPostText({gate:secondGate(),text});
  const hit=failures.find((x)=>x.code==="SECOND_DRAFT_UNDER15K_FULL_BURN_PROOF_REQUIRED");
  assert.equal(hit.detail.observedBodyCharCount,14999);
  assert.equal(failures.some((x)=>x.code==="SECOND_DRAFT_BODY_UNDER_15K"),false);
});

test("second draft observed 15000 body passes the length condition",()=>{
  const gate=secondGate(); gate.actualBodyCharCount=1;
  const text=`${SECOND_DRAFT_BODY_HEAD_DIRECTIVE}\n# 第1話　題\n${"あ".repeat(15000)}`;
  assert.deepEqual(validateSecondDraftPostText({gate,text}),[]);
});

test("second draft structural directive, title and markdown headings are excluded",()=>{
  const text=`${SECOND_DRAFT_BODY_HEAD_DIRECTIVE}\n# 第1話　題\n## 本文ヘッダ\n${"あ".repeat(14999)}`;
  const observed=observeSecondDraftBody(text,SECOND_DRAFT_BODY_HEAD_DIRECTIVE);
  assert.equal(observed.observedBodyCharCount,14999);
});

test("normal body observer ignores leading markdown title but not body prose",()=>{
  const observed=observeNormalFullburnBody(`# 第1話　題\n\n${"あ".repeat(14999)}`);
  assert.equal(observed.observedBodyCharCount,14999);
});


test("normal 15000+ with unburned natural expansion still fails",()=>{
  const gate=baseFullGate(); gate.textScaleAudit.unresolvedNaturalExpansionRemaining=true;
  const failures=validateFullPowerPostTextGate({preWriteResult:emptyPre,gate,bodyText:"あ".repeat(15000)});
  assert.ok(failures.some((x)=>x.code==="EPISODE_15K_NATURAL_EXPANSION_REMAINING"));
});

test("second draft total text can exceed 15K while body 14999 still requires body full-burn proof",()=>{
  const hugeTitle="# "+"題".repeat(1000);
  const text=`${SECOND_DRAFT_BODY_HEAD_DIRECTIVE}\n${hugeTitle}\n${"あ".repeat(14999)}`;
  const failures=validateSecondDraftPostText({gate:secondGate(),text});
  assert.ok(failures.some((x)=>x.code==="SECOND_DRAFT_UNDER15K_FULL_BURN_PROOF_REQUIRED"));
});

test("second draft 15000 body with stillThinRisk true fails despite length",()=>{
  const gate=secondGate(); gate.stillThinRisk=true;
  const text=`${SECOND_DRAFT_BODY_HEAD_DIRECTIVE}\n# 第1話　題\n${"あ".repeat(15000)}`;
  const failures=validateSecondDraftPostText({gate,text});
  assert.ok(failures.some((x)=>x.code==="SECOND_DRAFT_STILL_THIN_RISK_DENIED"));
});


test("second draft observed 14999 can pass with full-burn proof and no padding",()=>{
  const gate=secondGate(); gate.under15kFullBurnProof="all usable conditions burned; explicit HOLD preserved; further expansion would be padding";
  const text=`${SECOND_DRAFT_BODY_HEAD_DIRECTIVE}\n# 第1話　題\n${"あ".repeat(14999)}`;
  assert.deepEqual(validateSecondDraftPostText({gate,text}),[]);
});

test("second draft 15000 body still fails when length padding is detected",()=>{
  const gate=secondGate(); gate.lengthPaddingDetected=true;
  const text=`${SECOND_DRAFT_BODY_HEAD_DIRECTIVE}\n# 第1話　題\n${"あ".repeat(15000)}`;
  assert.ok(validateSecondDraftPostText({gate,text}).some((x)=>x.code==="SECOND_DRAFT_LENGTH_PADDING_DENIED"));
});


test("runtime prose observer quarantines repeated period-linebreak card fragmentation even when self-report says pass",()=>{
  const fragment = Array.from({length:160},(_,i)=>`「台詞${i}です」\n\n見た。\n\n`).join("");
  const observed=observeProseStructure(fragment);
  assert.equal(observed.audited,true);
  assert.ok(observed.failures.some((x)=>x.code==="GROUND_PROSE_THINNESS_OBSERVED"));
  assert.ok(observed.metrics.triggeredSignals.includes("PARAGRAPH_FRAGMENTATION"));
  assert.ok(observed.metrics.triggeredSignals.includes("ISOLATED_LINEBREAK_FRAGMENTATION"));
  const gate=baseFullGate();
  const failures=validateFullPowerPostTextGate({preWriteResult:emptyPre,gate,bodyText:fragment});
  assert.ok(failures.some((x)=>x.code==="GROUND_PROSE_THINNESS_OBSERVED"));
  assert.ok(failures.some((x)=>x.code==="FULL_POWER_THINNESS_SELF_REPORT_OVERRIDDEN_BY_RUNTIME_OBSERVATION"));
});

test("runtime prose observer does not impose a fixed paragraph sentence count",()=>{
  const paragraphs=Array.from({length:18},(_,i)=>`机の上には資料が残っていた。${i}枚目をめくる手は止まらず、会話の途中でも紙の位置と視線だけが少しずつ変わっていく。誰かが短く答えても、その返事だけで場面を切らず、次の動作まで同じ流れの中で運ぶ。`).join("\n\n");
  const observed=observeProseStructure(paragraphs);
  assert.equal(observed.audited,true);
  assert.deepEqual(observed.failures,[]);
});

test("runtime prose observer ignores short unit-test fixtures",()=>{
  const observed=observeProseStructure("見た。\n\n止まった。\n\n歩いた。");
  assert.equal(observed.audited,false);
  assert.deepEqual(observed.failures,[]);
});

test("runtime prose observer v002 catches short complete sentences packed into long paragraphs",()=>{
  const paragraph = "紙を置いた。視線が動いた。返事を待った。手を止めた。画面を見た。もう一度読んだ。椅子を引いた。資料を戻した。次の紙を取った。言葉を選んだ。";
  const packed = Array.from({length:14},()=>paragraph.repeat(2)).join("\n\n");
  const observed=observeProseStructure(packed);
  assert.equal(observed.audited,true);
  assert.ok(observed.metrics.triggeredSignals.includes("PERIOD_DENSE_SENTENCE_FRAGMENTATION"));
  assert.ok(observed.metrics.triggeredSignals.includes("LONG_PARAGRAPH_MICRO_SENTENCE_PACKING"));
  assert.ok(observed.failures.some((x)=>x.code==="GROUND_PROSE_THINNESS_OBSERVED"));
});

test("runtime prose observer v002 rejects linebreak-only repair of fragmented prose",()=>{
  const sentenceSet = "見た。止まった。歩いた。紙を置いた。返事を待った。手を動かした。画面を閉じた。椅子を戻した。資料を取った。次を読んだ。";
  const linebreakOnlyRepair = Array.from({length:16},()=>sentenceSet.repeat(3)).join("\n\n");
  const observed=observeProseStructure(linebreakOnlyRepair);
  assert.equal(observed.audited,true);
  assert.ok(observed.metrics.packedMicroSentenceParagraphRatio >= 0.45);
  assert.ok(observed.failures.some((x)=>x.code==="GROUND_PROSE_THINNESS_OBSERVED"));
});

test("runtime prose observer v002 allows long paragraphs whose sentences actually carry clauses",()=>{
  const paragraph = "机の上には資料が残っていて、誰かがページをめくるたびに、さっきまで隠れていた数字が少しずつ姿を見せる。野良ちゃんはその変化を黙って追いながら、答えを急がず、何が分かって何がまだ分からないのかを紙の端へ書き足していった。設計さんもすぐには結論を置かず、前のカードとの位置関係を確かめてから、話の流れが切れない場所へ新しい付箋を差し込む。修正刃さまは会話を止める代わりに、言い切りすぎた一文だけを指先で示し、そこから先の判断を本人たちへ返した。司書さんは棚へ戻す資料を抱えたまま、確認済みのものと未確認のものが混ざらないよう、机の左右を使って静かに分け直している。そうして作業が続くうちに、最初は一枚だった問いがいくつかの具体的な確認へほどけ、誰か一人の説明ではなく、場面全体の動きとして答えが見えるようになっていった。";
  const flowing = Array.from({length:10},()=>paragraph).join("\n\n");
  const observed=observeProseStructure(flowing);
  assert.equal(observed.audited,true);
  assert.equal(observed.metrics.triggeredSignals.includes("LONG_PARAGRAPH_MICRO_SENTENCE_PACKING"),false);
  assert.deepEqual(observed.failures,[]);
});


test("runtime prose observer v003 quarantines repeated bare speech-tag dialogue splits",()=>{
  const block = `「新機能は分かりやすいんだよね」\n野良ちゃんが言う。「押せるから」\n\n`;
  const filler = `机の上には確認済みの紙と未確認の紙が分けて置かれていて、会話が進むたびに参照する束だけが少しずつ入れ替わる。誰かが短く答えても、その返事だけで場面を切らず、次の判断材料まで同じ流れの中で運んでいく。\n\n`;
  const text = Array.from({length:12},()=>block+filler).join("");
  const observed=observeProseStructure(text);
  assert.equal(observed.audited,true);
  assert.ok(observed.metrics.triggeredSignals.includes("BARE_SPEECH_TAG_DIALOGUE_SPLIT"));
  assert.ok(observed.failures.some((x)=>x.code==="DIALOGUE_CONTINUITY_BARE_SPEECH_TAG_SPLIT_OBSERVED"));
});

test("runtime prose observer v003 allows meaningful action between dialogue segments",()=>{
  const block = `「そうなんですよー」\n司書さんが資料を一枚めくる。「でも、確認地点はボタンじゃないですからね」\n\n`;
  const filler = `机の上には確認済みの紙と未確認の紙が分けて置かれていて、ページがめくられるたびに次に見る資料が変わる。会話はその手元の変化と一緒に進み、誰が何を見ているのかも場面の中に残っている。\n\n`;
  const text = Array.from({length:12},()=>block+filler).join("");
  const observed=observeProseStructure(text);
  assert.equal(observed.audited,true);
  assert.equal(observed.metrics.triggeredSignals.includes("BARE_SPEECH_TAG_DIALOGUE_SPLIT"),false);
  assert.equal(observed.failures.some((x)=>x.code==="DIALOGUE_CONTINUITY_BARE_SPEECH_TAG_SPLIT_OBSERVED"),false);
});

test("runtime prose observer v003 does not quarantine a single bare speech-tag bridge",()=>{
  const one = `「新機能は分かりやすいんだよね」\n野良ちゃんが言う。「押せるから」\n\n`;
  const filler = Array.from({length:16},()=>`机の上では資料が動き、確認済みと未確認の位置が会話に合わせて変わっていく。短い返事だけで切らず、次の観測と判断まで同じ意味の流れとして文章の中で運ぶ。`).join("\n\n");
  const observed=observeProseStructure(one+filler);
  assert.equal(observed.audited,true);
  assert.equal(observed.metrics.bareSpeechTagBridgeCount,1);
  assert.equal(observed.failures.some((x)=>x.code==="DIALOGUE_CONTINUITY_BARE_SPEECH_TAG_SPLIT_OBSERVED"),false);
});


test("runtime prose observer v004 quarantines repeated unsupported short beats before dialogue",()=>{
  const block = `野良ちゃんの耳が少し上がった。\n「それなら、あたし好き」\n\n`;
  const filler = `机の上には確認済みの紙と未確認の紙が分けて置かれていて、会話が進むたびに参照する束だけが少しずつ入れ替わる。判断の流れが続くところでは、短い情報を毎回独立させず、前後の意味と一緒に運んでいく。\n\n`;
  const text = Array.from({length:16},()=>block+filler).join("");
  const observed=observeProseStructure(text);
  assert.equal(observed.audited,true);
  assert.ok(observed.metrics.triggeredSignals.includes("UNSUPPORTED_SHORT_BEAT_BEFORE_DIALOGUE_OVERUSE"));
  assert.ok(observed.failures.some((x)=>x.code==="SHORT_BEAT_INDEPENDENCE_OVERUSE_OBSERVED"));
});

test("runtime prose observer v004 allows occasional short beat before dialogue",()=>{
  const one = `野良ちゃんの耳が少し上がった。\n「それなら、あたし好き」\n\n`;
  const filler = Array.from({length:18},()=>`机の上には資料が残っていて、視線と手元の動きが会話の内容に応じて少しずつ変わる。短い反応を独立させる必要がない場所では、前後の文が意味の流れを支えている。`).join("\n\n");
  const observed=observeProseStructure(one+filler);
  assert.equal(observed.audited,true);
  assert.equal(observed.metrics.shortBeatBeforeDialogueCount,1);
  assert.equal(observed.failures.some((x)=>x.code==="SHORT_BEAT_INDEPENDENCE_OVERUSE_OBSERVED"),false);
});

test("runtime prose observer v004 allows supported prose before dialogue",()=>{
  const block = `野良ちゃんは机の端に残っていたカードを拾い、さっきまで黙っていた理由を確かめるように裏返してから、隣の資料へ重ねた。\n「それなら、あたし好き」\n\n`;
  const filler = `会話の前後では、誰が何を見て何を変えたのかが一つの意味流として残っている。独立した一拍には場面情報があり、短さそのものを成功条件にも失敗条件にもしない。\n\n`;
  const text = Array.from({length:14},()=>block+filler).join("");
  const observed=observeProseStructure(text);
  assert.equal(observed.audited,true);
  assert.equal(observed.metrics.triggeredSignals.includes("UNSUPPORTED_SHORT_BEAT_BEFORE_DIALOGUE_OVERUSE"),false);
  assert.equal(observed.failures.some((x)=>x.code==="SHORT_BEAT_INDEPENDENCE_OVERUSE_OBSERVED"),false);
});
