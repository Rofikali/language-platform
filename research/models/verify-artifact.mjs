// Hash user-supplied research files; never download or publish.
import {constants} from 'node:fs';import {open,readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {basename} from 'node:path';import {pathToFileURL} from 'node:url';import assert from 'node:assert/strict';
export async function hashFile(path,maxBytes=256*1024*1024){
 assert.ok(Number.isSafeInteger(maxBytes)&&maxBytes>=0&&maxBytes<=256*1024*1024,'Invalid size budget');
 // Fail closed if no-follow is unavailable; this research verifier targets Linux.
 assert.ok(typeof constants.O_NOFOLLOW==='number','No-follow unavailable');const file=await open(path,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
 try{const before=await file.stat({bigint:true});assert.ok(before.isFile(),'Regular file required');assert.ok(before.size<=BigInt(maxBytes),'Research file exceeds bound');const h=createHash('sha256');const buffer=Buffer.alloc(65536);let total=0;
  while(true){const {bytesRead}=await file.read(buffer,0,buffer.length,total);if(!bytesRead)break;total+=bytesRead;assert.ok(total<=maxBytes,'File exceeds bound');h.update(buffer.subarray(0,bytesRead));}
  const after=await file.stat({bigint:true});assert.equal(BigInt(total),before.size,'File size changed');for(const key of ['size','mtimeNs','ctimeNs'])assert.equal(after[key],before[key],'File changed while hashing');return h.digest('hex');
 }finally{await file.close();}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const [id,path]=process.argv.slice(2);assert.ok(id&&path,'Usage: pnpm model:verify <candidate-id> <local-model-path>');const m=JSON.parse(await readFile(new URL('./candidates.json',import.meta.url),'utf8'));const candidate=m.candidates.find(c=>c.id===id);const artifact=candidate?.artifacts.find(a=>a.path===basename(path));assert.ok(artifact,'Unknown candidate artifact');assert.equal(await hashFile(path),artifact.sha256,'SHA-256 mismatch');console.log('Local artifact matches recorded advertised SHA-256; compatibility and rights are not approved.');}
