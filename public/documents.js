export const MAX_TEXT_BYTES=1024*1024;
export function decodeText(bytes){if(!(bytes instanceof Uint8Array))throw new TypeError('Expected bytes');if(bytes.byteLength>MAX_TEXT_BYTES)throw new RangeError('Text file exceeds 1 MiB');const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);if(text.includes('\0'))throw new Error('NUL is not supported');return text.replace(/\r\n|\r/g,'\n');}
export function textMetrics(text){return {points:Array.from(text).length,words:text.trim()?text.trim().split(/\s+/u).length:0,lines:text.split(/\r\n|\r|\n/u).length};}
