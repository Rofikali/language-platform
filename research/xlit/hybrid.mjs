// Research-only orchestration, not a public UI or a runtime import.
// Reuse the exact existing experimental dictionary; evaluation references are not a lexicon.
import {suggestion,parseCustomLexicon} from '../../public/transliteration.js';
const MAX_CANDIDATES=5;
function validateWord(word){
 if(typeof word!=='string'||!/^[A-Za-z]{1,32}$/.test(word))throw new Error('Expected bounded Roman word');
 return word.toLowerCase();
}
function validateCandidate(text){
 if(typeof text!=='string'||text.length<1||text.length>128||!/^\p{Script=Bengali}+(?:[\u200c\u200d]\p{Script=Bengali}+)*$/u.test(text))throw new Error('Invalid candidate text');
 return text;
}
export function createHybrid({customSource='',predict=null}={}){
 if(predict!==null&&typeof predict!=='function')throw new TypeError('Invalid predictor');
 const custom=parseCustomLexicon(customSource);
 let busy=false;
 return Object.freeze({async suggest(word,{signal,includeNeuralForKnown=false}={}){
  const key=validateWord(word);
  if(typeof includeNeuralForKnown!=='boolean')throw new TypeError('Invalid routing option');
  signal?.throwIfAborted();
  const exactCustom=custom.lookup(key),exact=exactCustom??suggestion(key);
  const candidates=[],seen=new Set();
  const add=(text,source)=>{validateCandidate(text);if(seen.has(text)||candidates.length>=MAX_CANDIDATES)return;seen.add(text);candidates.push(Object.freeze({text,source}));};
  if(exact!==null&&exact!==undefined)add(exact,exactCustom!==undefined?'custom':'dictionary');
  if((exact!==null&&exact!==undefined&&!includeNeuralForKnown)||predict===null)return Object.freeze({word:key,candidates:Object.freeze(candidates),neuralUsed:false,budgetLimited:false});
  if(busy)throw new Error('Neural inference already active');
  busy=true;
  try{
   const result=await predict(key,{signal});signal?.throwIfAborted();
   if(!result||!Array.isArray(result.candidates)||result.candidates.length<1||result.candidates.length>MAX_CANDIDATES||typeof result.budgetLimited!=='boolean')throw new Error('Invalid predictor result');
   let last=Infinity;const neuralSeen=new Set();
   for(const candidate of result.candidates){
    if(!candidate||!Number.isFinite(candidate.logProbability)||candidate.logProbability>0||candidate.logProbability>last)throw new Error('Invalid neural ranking');
    const text=validateCandidate(candidate.text);if(neuralSeen.has(text))throw new Error('Duplicate neural candidate');neuralSeen.add(text);
    last=candidate.logProbability;add(text,'neural');
   }
   return Object.freeze({word:key,candidates:Object.freeze(candidates),neuralUsed:true,budgetLimited:result.budgetLimited});
  }finally{busy=false;}
 }});
}
