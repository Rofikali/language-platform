// Reproducible dictionary baseline and scoring of historical owner observations.
// No model execution, runtime imports, downloads, edits or persistence.
import {suggestion,rankedSuggestions} from '../../public/transliteration.js';
import {DRAFT_REFERENCES} from './draft-references.mjs';
import {scoreRows} from './score.mjs';
const observed=Object.freeze([
 Object.freeze({roman:'moi',text:'মই'}),
 Object.freeze({roman:'axomiya',text:'আসমীয়া'}),
 Object.freeze({roman:'namaskar',text:'নামাস্কাৰ'})
]);
function summarize(rows){
 const metrics=scoreRows(rows),emitted=metrics.rows-metrics.missing;
 return Object.freeze({...metrics,emitted,coverage:emitted/metrics.rows,top1AmongEmitted:emitted?rows.filter(row=>row.references.includes(row.candidates[0])).length/emitted:null});
}
export function evaluateDictionaryDraft(){
 const data=DRAFT_REFERENCES.filter(x=>x.split==='draft-evaluation');
 const exact=[],ranked=[];
 for(const row of data){
  const hit=suggestion(row.roman),candidates=hit===null?[]:[hit];
  exact.push({...row,candidates});
  ranked.push({...row,candidates:[...new Set([...candidates,...rankedSuggestions(row.roman).map(x=>x.text)])].slice(0,5)});
 }
 return Object.freeze({referenceStatus:'agent-draft-unreviewed',heldOut:false,diagnosticRows:3,evaluationRows:data.length,exact:summarize(exact),ranked:summarize(ranked)});
}
export function scoreRecordedSmoke(){
 const references=DRAFT_REFERENCES.filter(x=>x.split==='diagnostic');
 const rows=references.map(row=>{
  const item=observed.find(x=>x.roman===row.roman);if(!item)throw new Error('Missing recorded diagnostic');
  const exact=suggestion(row.roman);
  return {...row,neural:[item.text],dictionary:exact===null?[]:[exact]};
 });
 if(rows.length!==observed.length)throw new Error('Unexpected diagnostic reference set');
 return Object.freeze({referenceStatus:'agent-draft-unreviewed',observationStatus:'owner-reported-actual-not-rerun',modelRevision:'c4065f395489f928cec58ca9a1840f68589a4b9b',neural:summarize(rows.map(x=>({...x,candidates:x.neural}))),dictionary:summarize(rows.map(x=>({...x,candidates:x.dictionary}))),rows:Object.freeze(rows.map(x=>Object.freeze({roman:x.roman,references:x.references,neural:x.neural[0],dictionary:x.dictionary[0]??null})))});
}
