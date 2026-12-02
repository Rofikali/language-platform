// Synthetic test entrypoint only. Never import a real model/runtime.
import {parentPort} from 'node:worker_threads';
import {createEndpoint} from './worker-protocol.mjs';
const endpoint=createEndpoint(async word=>{if(word!=='moi')throw new Error('Unsupported fixture');return {candidates:[{text:'মই',logProbability:-1}],budgetLimited:false};});
parentPort.once('message',async message=>{parentPort.postMessage(await endpoint(message));});
