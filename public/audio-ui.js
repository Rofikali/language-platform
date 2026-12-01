import {createAudioController} from './audio-controller.js';
const input=document.getElementById('audio-file'),run=document.getElementById('audio-run'),cancel=document.getElementById('audio-cancel'),status=document.getElementById('audio-status');
const supported=typeof Worker==='function';
function render(state){run.disabled=!supported||state.busy||!input.files?.length;cancel.disabled=!state.cancellable;status.textContent=state.message;}
const controller=createAudioController({makeWorker:()=>new Worker('/audio-worker.js',{type:'module'}),onState:render});
render(controller.state());
input.addEventListener('change',()=>controller.cancel(input.files?.length?'Ready for local analysis.':'Choose a WAV file.'));
if(!supported)status.textContent='Local worker unavailable.';
cancel.addEventListener('click',()=>controller.cancel());
run.addEventListener('click',()=>{if(supported)controller.start(input.files?.[0]);});
window.addEventListener('pagehide',()=>controller.cancel('Analysis stopped.'));
