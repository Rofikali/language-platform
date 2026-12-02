// Actual DOM + synthetic disposable worker; not the production editor or real linguistic evidence.
import {createEditorSuggestions} from './editor-suggestions.mjs';
import {createHybrid} from './hybrid.mjs';
import {createWorkerPredictor} from './worker-client.mjs';
import {insertText} from '../../public/text.js';
const check=(v,m)=>{if(!v)throw new Error(m);};
export async function runEditorFixture(){
 const roman=document.createElement('input'),editor=document.createElement('textarea'),list=document.createElement('div');
 document.body.append(roman,editor,list);let revision=0,composing=false,workers=0;
 const predict=createWorkerPredictor({timeoutMs:5000,makeWorker(){workers++;return new Worker('/fixture-worker.mjs',{type:'module'});}});
 const hybrid=createHybrid({predict});
 const controller=createEditorSuggestions({
  readContext:()=>({word:roman.value,revision,lexiconRevision:0,start:editor.selectionStart,end:editor.selectionEnd,composing}),
  suggest:hybrid.suggest,
  insert:(text,context)=>{const next=insertText(editor.value,context.start,context.end,text);editor.value=next.text;editor.setSelectionRange(next.cursor,next.cursor);revision++;}
 });
 const invalidate=()=>{controller.invalidate();list.replaceChildren();};
 roman.addEventListener('input',invalidate);editor.addEventListener('input',()=>{revision++;invalidate();});
 roman.addEventListener('compositionstart',()=>{composing=true;invalidate();});
 roman.addEventListener('compositionend',()=>{composing=false;invalidate();});
 function setRoman(value){roman.value=value;roman.dispatchEvent(new Event('input'));}
 function render(offer){list.replaceChildren();if(!offer)return;for(const [i,c] of offer.candidates.entries()){const b=document.createElement('button');b.type='button';b.textContent=c.text+' · '+c.source;b.addEventListener('click',()=>{controller.accept(offer,i);list.replaceChildren();});list.append(b);}}
 try{
  setRoman('moi');render(await controller.request());check(workers===0&&editor.value==='','dictionary fast path or premature insertion');
  const button=list.firstChild;button.click();check(editor.value==='মই','dictionary insert');button.click();check(editor.value==='মই','offer replay');
  setRoman('unknown');render(await controller.request());check(workers===1&&list.firstChild.textContent.includes('neural'),'worker result not labelled');
  editor.setSelectionRange(0,0);list.firstChild.click();check(editor.value==='মই','stale selection inserted');
  editor.setSelectionRange(editor.value.length,editor.value.length);
  setRoman('hold');const pending=controller.request();setRoman('ami');check(await pending===null,'cancelled result published');check(workers===2,'worker not used');
  render(await controller.request());list.firstChild.click();check(editor.value==='মইআমি','recovery insert');
  roman.dispatchEvent(new Event('compositionstart'));let refused=false;try{await controller.request();}catch(e){refused=/composition/.test(e.message);}check(refused,'composition not refused');
  roman.dispatchEvent(new Event('compositionend'));
  return {dictionaryFastPath:true,explicitInsert:true,staleSelectionRefused:true,cancelledResultRefused:true,recovered:true,compositionRefused:true};
 }finally{controller.dispose();roman.remove();editor.remove();list.remove();}
}
