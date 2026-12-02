export const MAX_TEXT_BYTES=1024*1024;
export function decodeText(bytes){if(!(bytes instanceof Uint8Array))throw new TypeError('Expected bytes');if(bytes.byteLength>MAX_TEXT_BYTES)throw new RangeError('Text file exceeds 1 MiB');const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);if(text.includes('\0'))throw new Error('NUL is not supported');return text.replace(/\r\n|\r/g,'\n');}
// Same ECMAScript whitespace and CR/LF semantics as the original array-based counter.
export function textMetrics(text){
 if(typeof text!=='string')throw new TypeError('Expected text');
 let points=0,words=0,lines=1,inWord=false,previousCR=false;
 for(const ch of text){
  points++;
  if(/\s/u.test(ch))inWord=false;
  else if(!inWord){words++;inWord=true;}
  if(ch==='\r'||(ch==='\n'&&!previousCR))lines++;
  previousCR=ch==='\r';
 }
 return {points,words,lines};
}
export const MAX_LIVE_METRIC_UNITS=1048576,MAX_INSPECT_UNITS=128;
function byteLength(cp){return cp<=0x7f?1:cp<=0x7ff?2:cp<=0xffff?3:4;}
function category(ch){
 if(ch==='ৰ')return 'Assamese ra';
 if(ch==='ৱ')return 'Assamese wa';
 if(ch==='র')return 'Bengali ra';
 if(/\p{M}/u.test(ch))return 'Combining mark';
 if(/\p{Cf}/u.test(ch))return 'Format character';
 if(/\p{Cc}/u.test(ch))return 'Control character';
 if(/\s/u.test(ch))return 'Whitespace';
 if(/\p{L}/u.test(ch))return 'Letter';
 if(/\p{N}/u.test(ch))return 'Number';
 if(/\p{P}/u.test(ch))return 'Punctuation';
 if(/\p{S}/u.test(ch))return 'Symbol';
 return 'Other';
}
export function inspectSelection(text,start,end){
 if(typeof text!=='string'||!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<=start||end>text.length||end-start>MAX_INSPECT_UNITS)throw new RangeError('Select 1–128 UTF-16 units.');
 const selection=text.slice(start,end);
 if(/[\uD800-\uDFFF]/u.test(selection))throw new RangeError('Select complete Unicode code points.');
 let offset=start,bytes=0;const rows=[];
 for(const ch of selection){
  const cp=ch.codePointAt(0),length=byteLength(cp);
  rows.push({offset,code:'U+'+cp.toString(16).toUpperCase().padStart(4,'0'),units:ch.length,bytes:length,category:category(ch)});
  offset+=ch.length;bytes+=length;
 }
 return {start,end,units:end-start,points:rows.length,bytes,rows};
}
