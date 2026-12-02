// Original limited experimental dictionary. No linguistic approval or model inference.
export const MAX_PHRASE_UNITS=4096,MAX_PHRASE_OUTPUT=8192;
const words=new Map(Object.entries({moi:'মই',ami:'আমি',tumi:'তুমি',apuni:'আপুনি',axomiya:'অসমীয়া',asomiya:'অসমীয়া',axom:'অসম',asom:'অসম',namaskar:'নমস্কাৰ',aji:'আজি',bhal:'ভাল',dhanyabad:'ধন্যবাদ',pani:'পানী',ghar:'ঘৰ',bhasha:'ভাষা',kotha:'কথা'}));
export const MAX_CUSTOM_SOURCE=16384,MAX_CUSTOM_ENTRIES=128,MAX_CUSTOM_WORD=64;
function romanKey(value){
 if(typeof value!=='string'||value.length>256)return null;
 const raw=value.trim();return /^[A-Za-z]{1,32}$/.test(raw)?raw.toLowerCase():null;
}
export function suggestion(value,custom=null){
 const key=romanKey(value);return key===null?null:custom?.lookup(key)??words.get(key)??null;
}
// Parse a complete user-provided snapshot; do not mutate the active lexicon.
export function parseCustomLexicon(source){
 if(typeof source!=='string'||source.length>MAX_CUSTOM_SOURCE||/[\uD800-\uDFFF\0]/u.test(source))throw new RangeError('Custom dictionary text outside limits');
 const entries=new Map();let overrides=0;
 const lines=source.split(/\r\n|\r|\n/u);
 for(let i=0;i<lines.length;i++){
  const line=lines[i].trim();if(!line)continue;
  const fail=()=>{throw new Error('Invalid or duplicate mapping at line '+(i+1));};
  const separator=line.indexOf('=');if(separator<=0||line.indexOf('=',separator+1)!==-1)fail();
  const key=romanKey(line.slice(0,separator)),word=line.slice(separator+1).trim();
  if(key===null||entries.has(key)||!word.length||word.length>MAX_CUSTOM_WORD||!/^\p{L}/u.test(word)||/[\u200c\u200d]$/u.test(word))fail();
  for(const ch of word)if(ch!=='\u200c'&&ch!=='\u200d'&&(!/^[\u0980-\u09ff]$/u.test(ch)||!/[\p{L}\p{M}]/u.test(ch)))fail();
  if(entries.size>=MAX_CUSTOM_ENTRIES)throw new RangeError('Custom dictionary exceeds '+MAX_CUSTOM_ENTRIES+' entries');
  entries.set(key,word);if(words.has(key))overrides++;
 }
 return Object.freeze({size:entries.size,overrides,lookup:key=>entries.get(key)});
}
export function previewPhrase(value,custom=null){
 if(typeof value!=='string'||value.length>MAX_PHRASE_UNITS||/[\uD800-\uDFFF\0]/u.test(value))throw new RangeError('Phrase outside supported text limits');
 const parts=[];let end=0,converted=0,unknown=0,skipped=0,size=0;
 function append(s){size+=s.length;if(size>MAX_PHRASE_OUTPUT)throw new RangeError('Phrase output too large');parts.push(s);}
 // Whole letter/mark/number/underscore runs: do not partially convert mixed-script or identifier tokens.
 for(const token of value.matchAll(/[\p{L}\p{M}\p{N}_]+/gu)){
  const word=token[0];append(value.slice(end,token.index));
  if(/^[A-Za-z]+$/.test(word)){
   const candidate=word.length<=32?suggestion(word,custom):null;
   if(candidate!==null){append(candidate);converted++;}else{append(word);unknown++;}
  }else{append(word);skipped++;}
  end=token.index+word.length;
 }
 append(value.slice(end));
 return {text:parts.join(''),converted,unknown,skipped};
}
