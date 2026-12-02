// Browser-only synthetic exercise of the same research client and protocol.
import {createWorkerPredictor} from './worker-client.mjs';
const expect=(ok,label)=>{if(!ok)throw new Error(label);};
async function rejects(p,match){try{await p;}catch(e){expect(match.test(String(e)),String(e));return;}throw new Error('Expected rejection');}
async function run(){
 let created=0,terminated=0;const makeWorker=()=>{
  const worker=new Worker('/fixture-worker.mjs',{type:'module'});created++;
  const terminate=worker.terminate.bind(worker);worker.terminate=()=>{terminated++;terminate();};return worker;
 };
 const predict=createWorkerPredictor({makeWorker,timeoutMs:5000});
 const expected=await predict('MOI');expect(expected.candidates[0].text==='মই'&&expected.candidates.length===1,'structured clone result');
 await rejects(predict('fail'),/Worker prediction failed/);
 await rejects(predict('invalid'),/Unexpected worker response identity/);
 const controller=new AbortController();const hold=predict('hold',{signal:controller.signal});
 await rejects(predict('moi'),/already active/);controller.abort();await rejects(hold,/AbortError/);
 const quick=createWorkerPredictor({makeWorker,timeoutMs:100});
 await rejects(quick('hold'),/timed out/);
 const recovered=await predict('moi');expect(recovered.candidates[0].text==='মই','retry after cancellation');
 expect(created===6&&terminated===6,'all workers terminated once');
 return {ok:true,created,terminated};
}
run().then(result=>{globalThis.lpWorkerResult=result;},error=>{globalThis.lpWorkerResult={ok:false,error:String(error)};});
