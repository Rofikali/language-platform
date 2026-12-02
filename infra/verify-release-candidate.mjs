// Independent local verification of review-only staged files against an explicit Git commit.
// No upload, hosting credentials, provider API, installation or network.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {constants} from 'node:fs';
import {lstat,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {PUBLIC_FILES} from '../public/static-assets.js';
const MAX_ASSET=25*1024*1024,MAX_MANIFEST=256*1024;
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const exactSha=sha=>typeof sha==='string'&&/^[a-f0-9]{40}$/.test(sha);
const git=(args,options={})=>execFileSync('git',args,{maxBuffer:26*1024*1024,...options});
function sourceAssets(commit){
 assert.ok(exactSha(commit),'An explicit full source commit is required');
 assert.equal(git(['rev-parse',commit+'^{commit}'],{encoding:'utf8'}).trim(),commit,'Not an exact commit');
 const rows=git(['ls-tree','-r','-z',commit,'--','public/'],{encoding:'utf8'}).split('\0').filter(Boolean);
 const byPath=new Map();
 for(const row of rows){
  const match=/^100644 blob ([a-f0-9]{40})\tpublic\/([a-zA-Z0-9_.-]+)$/.exec(row);
  assert.ok(match&&PUBLIC_FILES.includes(match[2])&&!byPath.has(match[2]),'Unexpected committed asset');
  const bytes=git(['cat-file','blob',match[1]]);
  assert.ok(bytes.length<=MAX_ASSET,'Committed asset exceeds bound');
  byPath.set(match[2],{path:match[2],bytes:bytes.length,sha256:digest(bytes)});
 }
 assert.deepEqual([...byPath.keys()].sort(),[...PUBLIC_FILES].sort(),'Committed asset inventory mismatch');
 return PUBLIC_FILES.map(path=>byPath.get(path));
}
async function readBounded(path,maximum){
 const handle=await open(path,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
 try{
  const stat=await handle.stat();assert.ok(stat.isFile()&&stat.size<=maximum,'Not a bounded regular file');
  const data=Buffer.alloc(stat.size);let offset=0;
  while(offset<data.length){const {bytesRead}=await handle.read(data,offset,data.length-offset,offset);assert.ok(bytesRead>0,'Unexpected end of file');offset+=bytesRead;}
  const extra=Buffer.alloc(1);
  assert.equal((await handle.read(extra,0,1,data.length)).bytesRead,0,'File grew during read');
  return data;
 }finally{await handle.close();}
}
export async function verifyStagedTree(root,commit,expectedAssets){
 assert.ok(exactSha(commit),'An explicit full source commit is required');
 assert.ok(Array.isArray(expectedAssets)&&expectedAssets.length>0&&expectedAssets.length<=20000,'Invalid expected inventory');
 const names=new Set();
 for(const row of expectedAssets){
  assert.ok(row&&/^[a-zA-Z0-9_.-]+$/.test(row.path)&&row.path!=='.'&&row.path!=='..'&&!names.has(row.path)&&Number.isSafeInteger(row.bytes)&&row.bytes>=0&&row.bytes<=MAX_ASSET&&/^[a-f0-9]{64}$/.test(row.sha256),'Invalid expected asset');
  names.add(row.path);
 }
 assert.ok((await lstat(root)).isDirectory(),'Candidate must be a regular directory');
 const rootEntries=await readdir(root,{withFileTypes:true});
 assert.equal(rootEntries.length,2,'Unexpected candidate root entries');
 assert.ok(rootEntries.some(x=>x.name==='assets'&&x.isDirectory())&&rootEntries.some(x=>x.name==='manifest.json'&&x.isFile()),'Invalid candidate layout');
 const dir=join(root,'assets'),entries=await readdir(dir,{withFileTypes:true});
 assert.ok(entries.every(x=>x.isFile()),'Unexpected non-regular staged asset');
 assert.deepEqual(entries.map(x=>x.name).sort(),[...names].sort(),'Staged asset inventory mismatch');
 const expected={schema:1,sourceCommit:commit,authorization:'REVIEW_ONLY_NOT_DEPLOYABLE',assets:expectedAssets,treeSha256:digest(JSON.stringify(expectedAssets))};
 const manifest=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await readBounded(join(root,'manifest.json'),MAX_MANIFEST)));
 assert.deepEqual(manifest,expected,'Manifest does not match trusted source inventory');
 // Compare bytes to the expected commit, not merely to the supplied manifest.
 for(const row of expectedAssets){
  const bytes=await readBounded(join(dir,row.path),row.bytes);
  assert.equal(bytes.length,row.bytes,'Staged byte count mismatch: '+row.path);
  assert.equal(digest(bytes),row.sha256,'Staged digest mismatch: '+row.path);
 }
 const totalBytes=expectedAssets.reduce((n,row)=>n+row.bytes,0),largestAssetBytes=Math.max(...expectedAssets.map(x=>x.bytes));
 return {sourceCommit:commit,authorization:expected.authorization,treeSha256:expected.treeSha256,fileCount:names.size,totalBytes,largestAssetBytes,workersFreeStaticAssetSizeFit:names.size<=20000&&largestAssetBytes<=MAX_ASSET,pagesDashboardSizeFit:names.size<=1000&&largestAssetBytes<=MAX_ASSET};
}
export async function verifyReleaseCandidate(root,commit){
 return verifyStagedTree(root,commit,sourceAssets(commit));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [root,commit,...extra]=process.argv.slice(2);
 if(!root||!commit||extra.length)throw new Error('Usage: pnpm release:verify <candidate-root> <full-source-commit>');
 console.log(JSON.stringify(await verifyReleaseCandidate(root,commit),null,2));
}
