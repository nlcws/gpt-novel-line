// Host-model presentation judgment protocol.  This is an evidence / coverage
// boundary, NOT a literary meter or a punctuation rewriting algorithm.
import {sha256,digest,need,hasText,anchor,clone} from './editorial-evidence.js';

export const SURFACE_AXES=Object.freeze(['STOP_AND_FLOW','DIALOGUE_AND_PAUSE']);
const WIDTH=1200;

export function surfaceWindows(body){
 const pieces=[];
 // A bounded audit scope includes every UTF-16 unit, including blank lines.
 // Prefer ending at a whole line, but never truncate a long paragraph.
 for(let start=0;start<body.length;){
  let end=Math.min(body.length,start+WIDTH);
  if(end<body.length){
   const breakAt=body.lastIndexOf('\n',end);
   if(breakAt>start+WIDTH/2)end=breakAt+1;
   else if(end<body.length && /[\uDC00-\uDFFF]/u.test(body[end]))end--;
  }
  if(end<=start)end=Math.min(start+WIDTH,body.length);
  const quote=body.slice(start,end);
  pieces.push({id:'W'+String(pieces.length+1).padStart(3,'0'),anchor:{start,end,quote},sha256:sha256(quote),
   indicators:{periods:(quote.match(/。/gu)||[]).length,commas:(quote.match(/、/gu)||[]).length,
    dialogue:(quote.match(/[「」『』]/gu)||[]).length,breaks:(quote.match(/\r\n|\r|\n/gu)||[]).length}});
  start=end;
 }
 return pieces;
}

export function surfaceAssignment(body){
 const windows=surfaceWindows(body);
 return {bodySha:sha256(body),windows,axes:SURFACE_AXES,
  instruction:'Read every window in whole-work context. For each axis, compare KEEP and a concrete alternative; do not infer quality from punctuation counts. Lexical changes (including 。、「」『』 and spaces) require an EDIT_PATCH and a new full recheck; VISUAL_REFLOW may change line layout only.'};
}

export function assessSurface(body,o,assignment){
 need(o&&o.bodySha===sha256(body)&&o.assignmentSha===digest(assignment),'SURFACE_BINDING_MISMATCH');
 need(Array.isArray(o.decisions)&&o.decisions.length===assignment.windows.length*SURFACE_AXES.length,'SURFACE_WHOLE_BODY_COVERAGE_REQUIRED');
 const expected=assignment.windows.flatMap(w=>SURFACE_AXES.map(axis=>w.id+':'+axis));
 const seen=new Set(),needs=[];
 for(const d of o.decisions){
  const key=d.windowId+':'+d.axis;
  need(expected.includes(key)&&!seen.has(key),'SURFACE_DUPLICATE_OR_UNKNOWN_DECISION');seen.add(key);
  const w=assignment.windows.find(x=>x.id===d.windowId);
  need(d.windowSha===w.sha256,'SURFACE_WINDOW_HASH_MISMATCH');
  need(['KEEP','REOPEN'].includes(d.verdict)&&hasText(d.reason)&&hasText(d.alternative)&&hasText(d.comparison),'SURFACE_COMPARISON_REQUIRED');
  need(d.reason.trim()!==d.alternative.trim()&&d.alternative.trim()!==d.comparison.trim(),'SURFACE_COMPARISON_DUPLICATED');
  // An actual cited passage is required, rather than a generic whole-work PASS.
  anchor(body,d.actual,true);
  need(d.actual.start>=w.anchor.start&&d.actual.end<=w.anchor.end,'SURFACE_EVIDENCE_OUTSIDE_WINDOW');
  if(d.verdict==='REOPEN')needs.push({windowId:w.id,axis:d.axis,actual:clone(d.actual),reason:d.reason});
 }
 need(expected.every(k=>seen.has(k)),'SURFACE_COVERAGE_SET_MISMATCH');
 // One focused revision at a time, then recompute all windows from new text.
 // Returning all unresolved points prevents an early PASS; the host may choose
 // to combine compatible changes in one grounded edit plan.
 return {bodySha:sha256(body),assignmentSha:digest(assignment),decisions:clone(o.decisions),reopen:needs,verdict:needs.length?'REOPEN':'INTENTIONAL'};
}

export function verifySurfaceReopenIssues(s,o){
 if(!s.surfacePending?.length)return;
 for(const gap of s.surfacePending){
  need(o.issues.some(i=>i.disposition==='OPEN'&&['REWRITE','CUT','MERGE','MOVE','COOL'].includes(i.operation)&&
   i.issue_type==='PROSE_MOTION'&&i.final_anchor.start<gap.actual.end&&i.final_anchor.end>gap.actual.start&&
   i.final_anchor.end-i.final_anchor.start<=Math.max(400,gap.actual.end-gap.actual.start)*2),
   'SURFACE_REOPEN_WITHOUT_GROUNDED_ISSUE');
 }
}
