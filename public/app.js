import {layouts,insertText,deletePrevious} from './text.js';
import {localRecognition} from './speech.js';
const $=id=>document.getElementById(id);
const editor=$('editor'),language=$('language'),keyboard=$('keyboard'),status=$('status'),speechStatus=$('speech-status'),start=$('start'),stop=$('stop');
let recognition=null,epoch=0;
function count(){ $('count').textContent=Array.from(editor.value).length+' code points'; }
function apply(result){editor.value=result.text;editor.focus();editor.setSelectionRange(result.cursor,result.cursor);count();}
function insert(text){apply(insertText(editor.value,editor.selectionStart,editor.selectionEnd,text));}
function render(){keyboard.replaceChildren();editor.lang=language.value.split('-')[0];for(const key of layouts[language.value]){const btn=document.createElement('button');btn.type='button';btn.textContent=key;btn.lang=editor.lang;btn.addEventListener('pointerdown',e=>e.preventDefault());btn.addEventListener('click',()=>insert(key));keyboard.append(btn);}}
function cancel(){epoch++;const previous=recognition;recognition=null;if(previous){try{previous.abort();}catch{}}start.disabled=false;stop.disabled=true;}
language.addEventListener('change',()=>{cancel();speechStatus.textContent='Not recording.';render();});editor.addEventListener('input',count);
$('space').onclick=()=>insert(' ');$('newline').onclick=()=>insert('\n');$('backspace').onclick=()=>apply(deletePrevious(editor.value,editor.selectionStart,editor.selectionEnd));
$('clear').onclick=()=>{if(editor.value&&!confirm('Clear this document?'))return;cancel();speechStatus.textContent='Not recording.';apply({text:'',cursor:0});};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(editor.value);status.textContent='Copied.';}catch{status.textContent='Clipboard unavailable. Select and copy the text manually.';}};
$('download').onclick=()=>{const url=URL.createObjectURL(new Blob([editor.value],{type:'text/plain;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='document.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
start.onclick=async()=>{
 const token=++epoch;start.disabled=true;stop.disabled=false;speechStatus.textContent='Checking local speech availability…';
 try{
  const r=await localRecognition(window.SpeechRecognition||window.webkitSpeechRecognition,language.value);
  if(token!==epoch)return;recognition=r;
  r.onstart=()=>{if(token===epoch)speechStatus.textContent='Recording locally…';};
  r.onresult=e=>{if(token!==epoch)return;for(let i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal){insert(e.results[i][0].transcript);}}};
  r.onerror=e=>{if(token!==epoch)return;cancel();speechStatus.textContent='Speech stopped: '+e.error+'. Manual typing remains available.';};
  r.onend=()=>{if(token!==epoch)return;recognition=null;start.disabled=false;stop.disabled=true;speechStatus.textContent='Not recording. Review transcription.';};
  r.start();
 }catch(e){if(token===epoch){cancel();speechStatus.textContent=e instanceof Error?e.message:'Speech unavailable.';}}
};
stop.onclick=()=>{cancel();speechStatus.textContent='Stopped.';};
window.addEventListener('pagehide',cancel);render();count();
