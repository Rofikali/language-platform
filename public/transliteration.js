// Original limited experimental dictionary. No linguistic approval or model inference.
export const MAX_PHRASE_UNITS=4096,MAX_PHRASE_OUTPUT=8192;
const words=new Map(Object.entries({moi:'মই',ami:'আমি',tumi:'তুমি',apuni:'আপুনি',axomiya:'অসমীয়া',asomiya:'অসমীয়া',axom:'অসম',asom:'অসম',namaskar:'নমস্কাৰ',aji:'আজি',bhal:'ভাল',dhanyabad:'ধন্যবাদ',pani:'পানী',ghar:'ঘৰ',bhasha:'ভাষা',kotha:'কথা'}));
export function suggestion(value){if(typeof value!=='string'||value.length>256)return null;const key=value.trim().toLowerCase();return /^[a-z]{1,32}$/.test(key)?words.get(key)||null:null;}

export function previewPhrase(value){
 if(typeof value!=='string'||value.length>MAX_PHRASE_UNITS||/[\uD800-\uDFFF\0]/u.test(value))throw new RangeError('Phrase outside supported text limits');
 const parts=[];let end=0,converted=0,unknown=0,skipped=0,size=0;
 function append(s){size+=s.length;if(size>MAX_PHRASE_OUTPUT)throw new RangeError('Phrase output too large');parts.push(s);}
 // Whole letter/mark/number/underscore runs: do not partially convert mixed-script or identifier tokens.
 for(const token of value.matchAll(/[\p{L}\p{M}\p{N}_]+/gu)){
  const word=token[0];append(value.slice(end,token.index));
  if(/^[A-Za-z]+$/.test(word)){
   const candidate=word.length<=32?suggestion(word):null;
   if(candidate!==null){append(candidate);converted++;}else{append(word);unknown++;}
  }else{append(word);skipped++;}
  end=token.index+word.length;
 }
 append(value.slice(end));
 return {text:parts.join(''),converted,unknown,skipped};
}
