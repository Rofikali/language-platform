export const layouts = Object.freeze({
 'as-IN': Object.freeze(Array.from('অআইঈউঊঋএঐওঔকখগঘঙচছজঝঞটঠডঢণতথদধনপফবভমযৰলৱশষসহৎংঃঁািীুূৃেৈোৌ্০১২৩৪৫৬৭৮৯।').concat(['য়','ক্ষ','জ্ঞ','়'])),
 'en-IN': Object.freeze(Array.from('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,?!-'))
});
export function insertText(text,start,end,addition){return {text:text.slice(0,start)+addition+text.slice(end),cursor:start+addition.length};}
export function deletePrevious(text,start,end){
 if(start!==end)return insertText(text,start,end,'');
 if(start===0)return {text,cursor:0};
 if(typeof Intl.Segmenter!=='function')return insertText(text,start-Array.from(text.slice(0,start)).at(-1).length,start,'');
 const segments=new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text);
 const item=segments.containing(start-1);return insertText(text,item.index,Math.max(start,item.index+item.segment.length),'');
}
