// Sequential, injected research comparison. Never downloads or imports a runtime.
import {decodeWord} from './decoder.mjs';
import {decodeRanked} from './beam.mjs';
import {scoreRows} from './score.mjs';
import {DRAFT_REFERENCES} from './draft-references.mjs';
export async function compareDraft({encoder,decoder,Tensor,codec,signal,width=3,maxSteps=40,now=()=>performance.now()}){
 if(!Number.isInteger(width)||width<1||width>5||!Number.isInteger(maxSteps)||maxSteps<1||maxSteps>40)throw new RangeError('Comparison budget');
 const rows=[],greedy=[],ranked=[];
 // The known three smoke words are diagnostic only, not held-out evaluation.
 for(const item of DRAFT_REFERENCES){
  signal?.throwIfAborted();
  const args={encoder,decoder,Tensor,codec,word:item.roman,signal,maxSteps};
  const t=now();const first=await decodeWord(args);const greedyMs=now()-t;
  const u=now();const beam=await decodeRanked({...args,width});const rankedMs=now()-u;
  const candidates=beam.candidates.map(x=>x.text);
  rows.push({roman:item.roman,split:item.split,greedy:first,ranked:candidates,greedyMs,rankedMs,decoderCalls:beam.decoderCalls,budgetLimited:beam.budgetLimited});
  if(item.split==='draft-evaluation'){greedy.push({roman:item.roman,references:item.references,candidates:[first]});ranked.push({roman:item.roman,references:item.references,candidates});}
 }
 return {referenceStatus:'agent-draft-unreviewed',diagnosticRows:3,evaluationRows:greedy.length,greedy:scoreRows(greedy),ranked:scoreRows(ranked),rows};
}
