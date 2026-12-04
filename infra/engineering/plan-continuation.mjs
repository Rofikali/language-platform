// Read-only local adapter. Stdin is caller-supplied, not authenticated evidence.
import {readFile} from 'node:fs/promises';
import {planContinuation,planSessionContinuation} from './task-state.mjs';
const LIMIT = 32768;
try {
  const chunks=[]; let bytes=0;
  for await (const chunk of process.stdin) {
    bytes+=chunk.length; if(bytes>LIMIT) throw Error('input-too-large'); chunks.push(chunk);
  }
  const input=JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if (!input || typeof input!=='object' || Array.isArray(input) || !Object.hasOwn(input,'observation') || Object.keys(input).some(k=>!['observation','checkpoint','session'].includes(k))) throw Error('invalid-envelope');
  const registry=JSON.parse(await readFile(new URL('./tasks.json',import.meta.url),'utf8'));
  const plan=Object.hasOwn(input,'session')?planSessionContinuation(registry,input.observation,input.checkpoint??null,input.session):planContinuation(registry,input.observation,input.checkpoint??null);
  console.log(JSON.stringify(plan));
} catch {
  console.error('Continuation input refused; reconcile trusted state.');
  process.exitCode=1;
}
