// Read-only offline inspection of manually acquired model files, never inference.
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {outsideRepo,readBounded,parseJson,verifyArtifactIdentity,planBundle} from './local-bundle.mjs';
import {createCodec} from './decoder.mjs';
const register=JSON.parse(await readFile(new URL('../models/candidates.json',import.meta.url),'utf8'));
const candidate=register.candidates.find(c=>c.id==='assamese-xlit');
export async function inspectDirectory(directory,{repository=fileURLToPath(new URL('../../',import.meta.url))}={}){
 const root=await outsideRepo(directory,repository),files={},checks=[],metadata=new Map();
 // Continue independent metadata checks to report partial evidence; do not read
 // model graphs unless every metadata file and the codec contract are valid.
 for(const record of candidate.metadata){
  try{
   const data=await readBounded(join(root,record.path),record.bytes??1024*1024,record.bytes);
   const observed=verifyArtifactIdentity(data,record);
   metadata.set(record.path,parseJson(data));files[record.path]=observed;
   checks.push({name:record.path,status:'VERIFIED',...observed});
  }catch(e){checks.push({name:record.path,status:'REJECTED_OR_MISSING',reason:e.code||e.message});}
 }
 let codecStatus='NOT_RUN',codecReason;
 if(metadata.size===candidate.metadata.length){
  try{createCodec(metadata.get('model_config.json'),metadata.get('src_vocab.json'),metadata.get('tgt_vocab.json'));codecStatus='VERIFIED';}
  catch(e){codecStatus='REJECTED';codecReason=e.message;}
 }
 for(const record of candidate.artifacts){
  if(codecStatus!=='VERIFIED'){checks.push({name:record.path,status:'NOT_RUN',reason:'Metadata/codec incomplete'});continue;}
  try{
   const data=await readBounded(join(root,record.path),record.bytes,record.bytes);
   const observed=verifyArtifactIdentity(data,record);files[record.path]=observed;
   checks.push({name:record.path,status:'VERIFIED',...observed});
  }catch(e){checks.push({name:record.path,status:'REJECTED_OR_MISSING',reason:e.code||e.message});}
 }
 const complete=codecStatus==='VERIFIED'&&checks.every(c=>c.status==='VERIFIED');
 const report={repo:candidate.repo,revision:candidate.revision,checks,codecStatus,...(codecReason?{codecReason}:{}),complete,notice:'Read-only inspection; observed bytes are not rights approval or inference evidence.'};
 if(complete){const observed={schema:1,repo:candidate.repo,revision:candidate.revision,files};planBundle(observed);report.observed=observed;}
 return report;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(process.argv.length!==3||process.env.CI)throw new Error('Manual non-CI use only: pnpm model:inspect:xlit <external-directory>');
 try{const report=await inspectDirectory(process.argv[2]);console.log(JSON.stringify(report,null,2));if(!report.complete)process.exitCode=1;}
 catch(e){console.error('Inspection failed: '+(e.code||e.message));process.exitCode=1;}
}
