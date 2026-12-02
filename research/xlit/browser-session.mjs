// Explicit browser research handoff. Does not import runtime code or fetch files.
// A caller-supplied runtime factory MUST be independently reviewed and locally isolated.
import {loadPinnedBrowserBundle} from './browser-bundle.mjs';
import {openRankedSession} from './session-pair.mjs';
export function createPinnedBrowserSessionFactory({files,loadReviewedRuntime,width=3,maxSteps=40}){
 if(!Array.isArray(files)||files.length!==5||typeof loadReviewedRuntime!=='function')throw new Error('Explicit reviewed local inputs required');
 if(!Number.isInteger(width)||width<1||width>5||!Number.isInteger(maxSteps)||maxSteps<1||maxSteps>40)throw new Error('Invalid decoder budget');
 const selected=Object.freeze([...files]);let used=false;
 return async({signal}={})=>{
  signal?.throwIfAborted();if(used)throw new Error('Browser session factory already used');used=true;
  const bundle=await loadPinnedBrowserBundle(selected,{signal});signal?.throwIfAborted();
  const ort=await loadReviewedRuntime({signal});signal?.throwIfAborted();
  return openRankedSession(ort,bundle,{width,maxSteps,signal});
 };
}
