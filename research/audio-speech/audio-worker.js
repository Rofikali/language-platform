import {analyzeAudio} from './audio-analysis.js';
self.addEventListener('message',event=>{
 try{if(!(event.data instanceof ArrayBuffer))throw new Error('Audio bytes required');const result=analyzeAudio(new Uint8Array(event.data));self.postMessage({ok:true,result});}
 catch{self.postMessage({ok:false});}
},{once:true});
