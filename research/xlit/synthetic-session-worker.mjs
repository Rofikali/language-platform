// Actual worker-thread transport with synthetic state only; no runtime/model.
import {parentPort} from 'node:worker_threads';
import {createSessionEndpoint} from './persistent-worker.mjs';
const receive=createSessionEndpoint(async()=>{let count=0;return {async predict(){return {candidates:[{text:++count===1?'মই':'আমি',logProbability:-1}],budgetLimited:false};},async close(){}};});
parentPort.on('message',async message=>{parentPort.postMessage(await receive(message));});
