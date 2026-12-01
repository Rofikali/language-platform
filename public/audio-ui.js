import {createAudioController} from './audio-controller.js';
import {createMicrophoneController} from './microphone-controller.js';
import {microphoneLock} from './microphone-lock.js';
const $=id=>document.getElementById(id);
const input=$('audio-file'),run=$('audio-run'),cancel=$('audio-cancel'),status=$('audio-status'),micStart=$('mic-start'),micFinish=$('mic-finish'),micCancel=$('mic-cancel'),micStatus=$('mic-status');
const supported=typeof Worker==='function';
const micSupported=supported&&typeof AudioContext==='function'&&typeof AudioWorkletNode==='function'&&typeof navigator.mediaDevices?.getUserMedia==='function';
let audioState,micState;
function render(){
 const busy=micState?.busy||false;
 input.disabled=busy;run.disabled=!supported||audioState?.busy||busy||!input.files?.length;
 cancel.disabled=!audioState?.cancellable;status.textContent=audioState?.message||'Choose a WAV file.';
 micStart.disabled=!micSupported||busy||audioState?.busy;micFinish.disabled=!micState?.canFinish;micCancel.disabled=!micState?.canCancel;
 micStatus.textContent=micSupported?(micState?.message||'Microphone is off.'):'Local microphone capture unavailable.';
}
const controller=createAudioController({makeWorker:()=>new Worker('/audio-worker.js',{type:'module'}),onState:s=>{audioState=s;render();}});
const mic=createMicrophoneController({lock:microphoneLock,getStream:()=>navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false}),createContext:()=>new AudioContext(),createNode:ctx=>new AudioWorkletNode(ctx,'bounded-pcm-capture',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],channelCount:1,channelCountMode:'explicit'}),onState:s=>{micState=s;render();},onData:bytes=>controller.start(new Blob([bytes],{type:'audio/wav'}))});
audioState=controller.state();micState=mic.state();render();
input.addEventListener('change',()=>{if(!mic.state().busy)controller.cancel(input.files?.length?'Ready for local analysis.':'Choose a WAV file.');});
cancel.addEventListener('click',()=>controller.cancel());
run.addEventListener('click',()=>{if(supported&&!mic.state().busy)controller.start(input.files?.[0]);});
micStart.addEventListener('click',()=>{if(micSupported&&!controller.state().busy)mic.start();});
micFinish.addEventListener('click',()=>mic.finish());
micCancel.addEventListener('click',()=>mic.cancel());
window.addEventListener('pagehide',()=>{mic.cancel('Microphone stopped.');controller.cancel('Analysis stopped.');});
document.addEventListener('visibilitychange',()=>{if(document.hidden)mic.cancel('Microphone stopped when page became hidden.');});
