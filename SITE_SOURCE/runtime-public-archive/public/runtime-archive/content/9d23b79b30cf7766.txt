// Cross-work display contract: all FINAL_EDIT results share one visual grammar.
// Heuristic guards catch gross density drift; host literary judgment remains essential.
import {sha256,digest,need,hasText,anchor,clone} from './editorial-evidence.js';
import {surfaceWindows} from './surface-judgment.js';
import {seriesDisplayAssignment,assessSeriesDisplay} from './series-display-layer.js';

export const DISPLAY_PROFILE='TS90_OPEN_BREATH_HOUSE_v001';
export const DISPLAY_RULES=Object.freeze({
 prose:'Paragraphs are reader-sized meaning/breath units. Rebuild from the edited meaning, never copy source blank-line locations by default.',
 dialogue:'Separate dialogue turns visibly; use adjacent turns intentionally, reserving blank lines for shifts in pressure, speaker or attention.',
 pauses:'Use blank lines for shifts in focal action or thought. Use tightly grouped lines for a deliberate rhythmic series. No mechanical blank line after every sentence.',
 scene:'Scene separator ＊ must denote a real boundary; do not replace every paragraph break with a divider.',
 lexical:'Punctuation, meaningful spaces and quotation marks must be decided in EDIT_PATCH/SURFACE_JUDGMENT, not silently changed in VISUAL_REFLOW.',
 independence:'Apply this same house grammar across works, regardless of how densely or sparsely the author originally laid out the manuscript.'
});
const percentile=(v,p)=>v.length?v[Math.min(v.length-1,Math.floor(v.length*p))]:0;
export function displayDiagnostics(text){
 const blocks=[];const splitter=/(?:\r\n|\r|\n)[ \t　]*(?:(?:\r\n|\r|\n))/g;
 let pos=0,m;
 while((m=splitter.exec(text))){if(m.index>pos){const raw=text.slice(pos,m.index);if(raw.trim())blocks.push({start:pos,end:m.index,chars:[...raw.replace(/[\s　]/gu,'')].length,lines:raw.split(/\r\n|\r|\n/g).filter(x=>x.trim()).length});}pos=splitter.lastIndex;}
 if(pos<text.length&&text.slice(pos).trim()){const raw=text.slice(pos);blocks.push({start:pos,end:text.length,chars:[...raw.replace(/[\s　]/gu,'')].length,lines:raw.split(/\r\n|\r|\n/g).filter(x=>x.trim()).length});}
 const ordered=blocks.map(b=>b.chars).sort((a,b)=>a-b);
 const dense=blocks.filter(b=>b.chars>300||b.lines>8);
 const n=blocks.length,significant=n>=20&&text.length>=1500;
 const stat={blockCount:n,p50:percentile(ordered,.50),p75:percentile(ordered,.75),p90:percentile(ordered,.90),maximum:ordered.at(-1)??0,denseBlockCount:dense.length,nonemptyLines:text.split(/\r\n|\r|\n/g).filter(x=>x.trim()).length,crlfCount:(text.match(/\r\n|\r(?!\n)/g)||[]).length,excessiveBlankRuns:(text.match(/\n(?:[ \t　]*\n){4,}/g)||[]).length};
 // Not a desired punctuation/length quota: gross presentation drift only.
 const flags=[];
 if(stat.crlfCount)flags.push('INCONSISTENT_LINE_ENDINGS');
 if((text.length>=1200&&stat.maximum>650)||blocks.some(b=>b.lines>12))flags.push('OVERSIZED_READING_BLOCK');
 const notices=[];
 if(significant&&stat.p75>72)notices.push('REVIEW_WHOLE_WORK_PROSE_DENSITY');
 if(significant&&dense.length>Math.max(2,Math.ceil(n*.10)))flags.push('EXCESSIVE_DENSE_BLOCKS');
 if(stat.excessiveBlankRuns)flags.push('EXCESSIVE_EMPTY_SPACING');
 return {profileId:DISPLAY_PROFILE,stat,flags,notices,denseBlocks:dense.slice(0,40)};
}
export function displayAssignment(text,sourceText,seriesLayer=null){
 const windows=surfaceWindows(text).map(w=>({id:w.id,sha256:w.sha256,anchor:w.anchor}));
 const current=displayDiagnostics(text),source=displayDiagnostics(sourceText);
 return {profileId:DISPLAY_PROFILE,bodySha:sha256(text),windows,rules:DISPLAY_RULES,series:seriesDisplayAssignment(seriesLayer),diagnostics:current,sourceComparison:{baselineSha:sha256(sourceText),stats:source.stat},instruction:'Recheck visible whole-work rhythm against the same house grammar, independently of source line-break habits. Every window needs a concrete KEEP or REBUILD judgment. Hard display defects require repair; long prose is an advisory for editorial review, never an automatic failure. A waiver or previous source layout is not proof of convergence.'};
}
export function assessDisplay(text,output,assignment){
 need(output?.bodySha===sha256(text)&&output.profileId===DISPLAY_PROFILE&&output.assignmentSha===digest(assignment),'DISPLAY_BINDING_MISMATCH');
 need(['PASS','REBUILD'].includes(output.verdict)&&hasText(output.reason),'DISPLAY_VERDICT_OR_REASON_MISSING');
 need(Array.isArray(output.windows)&&output.windows.length===assignment.windows.length,'DISPLAY_WINDOW_COVERAGE_REQUIRED');
 const seen=new Set();let needs=false;
 for(const d of output.windows){
  const w=assignment.windows.find(x=>x.id===d.id);
  need(w&&!seen.has(d.id)&&d.windowSha===w.sha256,'DISPLAY_WINDOW_UNKNOWN_OR_STALE');seen.add(d.id);
  need(['KEEP','REBUILD'].includes(d.verdict)&&hasText(d.reason)&&hasText(d.alternative),'DISPLAY_LOCAL_COMPARISON_REQUIRED');
  anchor(text,d.actual,true);
  need(d.actual.start>=w.anchor.start&&d.actual.end<=w.anchor.end,'DISPLAY_ANCHOR_OUTSIDE_WINDOW');
  if(d.verdict==='REBUILD')needs=true;
 }
 need(assignment.windows.every(w=>seen.has(w.id)),'DISPLAY_WINDOW_COVERAGE_MISSING');
 const flags=assignment.diagnostics.flags;
 const series=assessSeriesDisplay(text,output.seriesReview??null,assignment.series,assignment.windows);
 const mustRebuild=needs||flags.length>0||output.verdict==='REBUILD'||series.rebuild;
 return {bodySha:sha256(text),profileId:DISPLAY_PROFILE,assignmentSha:digest(assignment),verdict:mustRebuild?'REBUILD':'PASS',series,flags:[...flags],hostVerdict:output.verdict,reason:output.reason,windows:clone(output.windows),diagnostics:assignment.diagnostics};
}
