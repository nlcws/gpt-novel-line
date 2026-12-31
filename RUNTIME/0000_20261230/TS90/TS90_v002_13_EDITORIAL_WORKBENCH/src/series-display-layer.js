// External per-series display contract; no series-specific assumptions in the generic Runtime.
import {sha256,digest,need,hasText,anchor} from './editorial-evidence.js';
export const SERIES_DISPLAY_SCHEMA='TS90_SERIES_DISPLAY_LAYER_v001';
export const SERIES_DOMAINS=Object.freeze(['PARAGRAPH','DIALOGUE','SPACING','SCENE','PUNCTUATION','RHYTHM','EXCEPTION']);
function ident(x){return typeof x==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,95}$/.test(x);}
function phrase(x,limit=3000){return hasText(x)&&x.length<=limit;}
export function freezeSeriesDisplayLayer(seriesId,layer,baseProfile){
 need(ident(seriesId),'SERIES_ID_INVALID');
 need(layer&&typeof layer==='object'&&!Array.isArray(layer),'SERIES_DISPLAY_LAYER_REQUIRED');
 need(layer.schema===SERIES_DISPLAY_SCHEMA&&layer.seriesId===seriesId,'SERIES_DISPLAY_IDENTITY_MISMATCH');
 need(ident(layer.version)&&ident(layer.profileId)&&layer.baseProfile===baseProfile,'SERIES_DISPLAY_PROFILE_INVALID');
 need(Array.isArray(layer.rules)&&layer.rules.length>=1&&layer.rules.length<=24,'SERIES_DISPLAY_RULES_REQUIRED');
 const ids=new Set();
 for(const rule of layer.rules){
  need(rule&&ident(rule.id)&&!ids.has(rule.id),'SERIES_DISPLAY_RULE_ID_INVALID');ids.add(rule.id);
  need(SERIES_DOMAINS.includes(rule.domain)&&phrase(rule.direction)&&phrase(rule.boundary),'SERIES_DISPLAY_RULE_INCOMPLETE');
 }
 need(Array.isArray(layer.references)&&layer.references.length<=8,'SERIES_DISPLAY_REFERENCES_INVALID');
 const refs=new Set();let totalBytes=0;
 for(const sample of layer.references){
  need(sample&&ident(sample.id)&&!refs.has(sample.id),'SERIES_DISPLAY_REFERENCE_ID_INVALID');refs.add(sample.id);
  need(sample.status==='APPROVED_FINAL'&&ident(sample.episodeId),'SERIES_DISPLAY_REFERENCE_NOT_APPROVED');
  need(phrase(sample.text,25000)&&sample.sha256===sha256(sample.text),'SERIES_DISPLAY_REFERENCE_HASH_INVALID');
  totalBytes+=Buffer.byteLength(sample.text,'utf8');
 }
 need(totalBytes<=100000,'SERIES_DISPLAY_REFERENCE_SIZE_LIMIT');
 const normalized={schema:SERIES_DISPLAY_SCHEMA,seriesId,version:layer.version,profileId:layer.profileId,baseProfile:baseProfile,
  rules:layer.rules.map(r=>({id:r.id,domain:r.domain,direction:r.direction,boundary:r.boundary})),
  references:layer.references.map(r=>({id:r.id,episodeId:r.episodeId,status:r.status,sha256:r.sha256,text:r.text}))};
 return {...normalized,sha256:digest(normalized)};
}
export function seriesDisplayAssignment(layer){
 if(!layer)return null;
 return {schema:layer.schema,seriesId:layer.seriesId,profileId:layer.profileId,version:layer.version,layerSha:layer.sha256,
  authority:'SERIES_PRESENTATION_ONLY_NOT_NARRATIVE_CANON',
  rules:layer.rules.map(r=>({...r,ruleSha:digest(r)})),
  references:layer.references.map(r=>({id:r.id,episodeId:r.episodeId,status:r.status,sha256:r.sha256,text:r.text})),
  instruction:'Apply every series-specific presentation rule while meeting the shared minimum. Compare every approved reference. Each rule requires an anchored APPLIED/INTENTIONAL_EXCEPTION/NOT_APPLICABLE verdict. Do not copy the exemplar wording or assume its plot facts. If style diverges without reason, choose REBUILD. Style is consistent across episodes, not identical formatting at every beat.'};
}
export function assessSeriesDisplay(text,review,assignment,windows=[]){
 if(!assignment){need(review==null,'UNREQUESTED_SERIES_DISPLAY_EVIDENCE');return {status:'NO_SERIES_DECLARED',sha256:null,referenceStatus:'NOT_APPLICABLE',rebuild:false};}
 need(review&&review.layerSha===assignment.layerSha&&review.seriesId===assignment.seriesId&&review.profileId===assignment.profileId,'SERIES_DISPLAY_EVIDENCE_BINDING_MISMATCH');
 need(Array.isArray(review.ruleChecks)&&review.ruleChecks.length===assignment.rules.length,'SERIES_DISPLAY_RULE_COVERAGE_REQUIRED');
 need(Array.isArray(review.referenceChecks)&&review.referenceChecks.length===assignment.references.length,'SERIES_DISPLAY_REFERENCE_COVERAGE_REQUIRED');
 need(Array.isArray(review.windowChecks)&&review.windowChecks.length===windows.length,'SERIES_DISPLAY_WINDOW_COVERAGE_REQUIRED');
 let rebuild=false;
 const seenRules=new Set(),seenRefs=new Set(),seenWindows=new Set();
 for(const check of review.windowChecks){
  const w=windows.find(x=>x.id===check.id);
  need(w&&!seenWindows.has(check.id)&&check.windowSha===w.sha256,'SERIES_DISPLAY_WINDOW_STALE_OR_DUPLICATE');seenWindows.add(check.id);
  need(['ALIGNED','INTENTIONAL_VARIATION','REBUILD'].includes(check.verdict)&&phrase(check.reason)&&phrase(check.alternative),'SERIES_DISPLAY_WINDOW_JUDGMENT_INCOMPLETE');
  anchor(text,check.actual,true);
  need(check.actual.start>=w.anchor.start&&check.actual.end<=w.anchor.end,'SERIES_DISPLAY_WINDOW_ANCHOR_OUTSIDE');
  if(check.verdict==='REBUILD')rebuild=true;
 }

 for(const check of review.ruleChecks){
  const rule=assignment.rules.find(r=>r.id===check.id);
  need(rule&&!seenRules.has(check.id)&&check.ruleSha===rule.ruleSha,'SERIES_DISPLAY_RULE_STALE_OR_DUPLICATE');seenRules.add(check.id);
  need(['APPLIED','INTENTIONAL_EXCEPTION','NOT_APPLICABLE','REBUILD'].includes(check.verdict)&&phrase(check.reason)&&phrase(check.alternative),'SERIES_DISPLAY_RULE_JUDGMENT_INCOMPLETE');
  anchor(text,check.actual,true);
  if(check.verdict==='REBUILD')rebuild=true;
 }
 for(const check of review.referenceChecks){
  const ref=assignment.references.find(r=>r.id===check.id);
  need(ref&&!seenRefs.has(check.id)&&check.sha256===ref.sha256,'SERIES_DISPLAY_REFERENCE_STALE_OR_DUPLICATE');seenRefs.add(check.id);
  need(['ALIGNED','INTENTIONAL_VARIATION','REBUILD'].includes(check.verdict)&&phrase(check.reason)&&phrase(check.comparison),'SERIES_DISPLAY_REFERENCE_JUDGMENT_INCOMPLETE');
  anchor(text,check.actual,true);
  if(check.verdict==='REBUILD')rebuild=true;
 }
 return {status:rebuild?'REBUILD':'PASS',sha256:assignment.layerSha,referenceStatus:assignment.references.length?'HOST_COMPARED_APPROVED_SAMPLES':'NO_APPROVED_REFERENCE_SUPPLIED',rebuild};
}
