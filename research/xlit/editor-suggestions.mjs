// Research-only explicit suggestion requests and single-use editor offers.
// No DOM, model download, document persistence or automatic insertion.
import {wordKey} from './worker-protocol.mjs';
const fields=['word','revision','lexiconRevision','start','end','composing'];
function snapshot(value){
 if(!value||typeof value.word!=='string'||value.word.length>32||typeof value.composing!=='boolean'||!['revision','lexiconRevision','start','end'].every(k=>Number.isSafeInteger(value[k])&&value[k]>=0)||value.end<value.start)throw new Error('Invalid editor context');
 return Object.freeze(Object.fromEntries(fields.map(k=>[k,value[k]])));
}
const same=(a,b)=>fields.every(k=>a[k]===b[k]);
function candidates(result,key){
 if(!result||result.word!==key||!Array.isArray(result.candidates)||result.candidates.length>5||typeof result.neuralUsed!=='boolean'||typeof result.budgetLimited!=='boolean')throw new Error('Invalid suggestion response');
 const seen=new Set(),out=[];
 for(const c of result.candidates){
  if(!c||typeof c.text!=='string'||c.text.length<1||c.text.length>128||!/^\p{Script=Bengali}+(?:[\u200c\u200d]\p{Script=Bengali}+)*$/u.test(c.text)||!['custom','dictionary','neural'].includes(c.source)||seen.has(c.text)||(c.source==='neural'&&!result.neuralUsed))throw new Error('Invalid suggestion candidate');
  seen.add(c.text);out.push(Object.freeze({text:c.text,source:c.source}));
 }
 return Object.freeze(out);
}
export function createEditorSuggestions({readContext,suggest,insert}){
 if(![readContext,suggest,insert].every(fn=>typeof fn==='function'))throw new Error('Editor callbacks required');
 let active=null,offer=null,disposed=false;
 function invalidate(){offer=null;active?.abort();}
 function isCurrent(context){return !disposed&&same(context,snapshot(readContext()))&&!context.composing;}
 return Object.freeze({
  invalidate,
  dispose(){disposed=true;invalidate();},
  busy:()=>active!==null,
  async request({includeNeuralForKnown=false}={}){
   if(disposed)throw new Error('Suggestion controller disposed');
   if(active)throw new Error('Suggestion request already active');
   if(typeof includeNeuralForKnown!=='boolean')throw new Error('Invalid routing option');
   offer=null;
   const context=snapshot(readContext());
   if(context.composing)throw new Error('Finish composition first');
   const key=wordKey(context.word),cancel=new AbortController();active=cancel;
   try{
    const result=await suggest(key,{signal:cancel.signal,includeNeuralForKnown});
    if(cancel.signal.aborted||!isCurrent(context))return null;
    const list=candidates(result,key);
    offer=Object.freeze({context,candidates:list,neuralUsed:result.neuralUsed,budgetLimited:result.budgetLimited});
    return offer;
   }catch(error){if(cancel.signal.aborted||!isCurrent(context))return null;throw error;}
   finally{active=null;}
  },
  accept(expected,index){
   if(disposed||active||!offer||offer!==expected)return false;
   if(!isCurrent(offer.context)){offer=null;return false;}
   if(!Number.isInteger(index)||index<0||index>=offer.candidates.length)return false;
   const {text}=offer.candidates[index],context=offer.context;
   // Consume before invoking the synchronous editor insertion callback.
   offer=null;insert(text,context);return true;
  }
 });
}
