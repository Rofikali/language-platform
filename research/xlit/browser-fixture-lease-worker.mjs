// Test-only actual Chromium worker lock contention; no storage or runtime.
import {createLeaseFactory,SYNTHETIC_SESSION_LOCK} from './model-lease.mjs';
const acquire=createLeaseFactory({name:SYNTHETIC_SESSION_LOCK});let release=null;
self.addEventListener('message',async event=>{
 try{
  if(event.data==='acquire'){if(release)throw new Error('Already acquired');release=await acquire();}
  else if(event.data==='release'){if(!release)throw new Error('No lease');await release();release=null;}
  else throw new Error('Invalid fixture request');
  self.postMessage({ok:true});
 }catch(error){self.postMessage({ok:false,contended:/another context/.test(error.message)});}
});
