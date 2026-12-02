// Versioned research-only single-request worker wire contract; no runtime or DOM imports.
export const PROTOCOL_VERSION=1;
function exact(value,keys){return value!==null&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length===keys.length&&keys.every(k=>Object.hasOwn(value,k));}
export function wordKey(word){
 if(typeof word!=='string'||!/^[A-Za-z]{1,32}$/.test(word))throw new Error('Invalid Roman word');
 return word.toLowerCase();
}
function idOK(id){return Number.isSafeInteger(id)&&id>0;}
export function requestFor(id,word){
 if(!idOK(id))throw new Error('Invalid request ID');
 return Object.freeze({version:PROTOCOL_VERSION,id,kind:'predict',word:wordKey(word)});
}
export function parseRequest(value){
 if(!exact(value,['version','id','kind','word'])||value.version!==PROTOCOL_VERSION||value.kind!=='predict')throw new Error('Invalid worker request');
 const request=requestFor(value.id,value.word);
 if(request.word!==value.word)throw new Error('Noncanonical worker request');
 return request;
}
export function validatedPrediction(value){
 if(!exact(value,['candidates','budgetLimited'])||!Array.isArray(value.candidates)||value.candidates.length<1||value.candidates.length>5||typeof value.budgetLimited!=='boolean')throw new Error('Invalid prediction');
 const seen=new Set(),candidates=[];let previous=Infinity;
 for(const c of value.candidates){
  if(!exact(c,['text','logProbability'])||typeof c.text!=='string'||c.text.length<1||c.text.length>128||!/^\p{Script=Bengali}+(?:[\u200c\u200d]\p{Script=Bengali}+)*$/u.test(c.text)||seen.has(c.text)||!Number.isFinite(c.logProbability)||c.logProbability>0||c.logProbability>previous)throw new Error('Invalid ranked candidate');
  seen.add(c.text);previous=c.logProbability;candidates.push(Object.freeze({text:c.text,logProbability:c.logProbability}));
 }
 return Object.freeze({candidates:Object.freeze(candidates),budgetLimited:value.budgetLimited});
}
export function successFor(id,prediction){
 if(!idOK(id))throw new Error('Invalid response ID');
 return Object.freeze({version:PROTOCOL_VERSION,id,kind:'result',prediction:validatedPrediction(prediction)});
}
export function failureFor(id){
 if(!idOK(id))throw new Error('Invalid response ID');
 return Object.freeze({version:PROTOCOL_VERSION,id,kind:'failure',code:'PREDICTION_FAILED'});
}
export function parseResponse(value,id){
 if(!idOK(id)||value?.id!==id||value.version!==PROTOCOL_VERSION)throw new Error('Unexpected worker response identity');
 if(value.kind==='failure'&&exact(value,['version','id','kind','code'])&&value.code==='PREDICTION_FAILED')throw new Error('Worker prediction failed');
 if(value.kind!=='result'||!exact(value,['version','id','kind','prediction']))throw new Error('Invalid worker response');
 return validatedPrediction(value.prediction);
}
// One-shot endpoint: ignore further input after admission; invalid request is rejected to host.
export function createEndpoint(predict){
 if(typeof predict!=='function')throw new TypeError('Predictor required');
 let used=false;
 return async value=>{
  if(used)throw new Error('Worker request already admitted');
  used=true;const request=parseRequest(value);
  try{
   const result=await predict(request.word);
   return successFor(request.id,{candidates:result.candidates,budgetLimited:result.budgetLimited});
  }catch{return failureFor(request.id);}
 };
}
