import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {verifyStagedTree} from '../infra/verify-release-candidate.mjs';
const commit='a'.repeat(40),hash=x=>createHash('sha256').update(x).digest('hex');
async function fixture(task){
 const root=await mkdtemp(join(tmpdir(),'lp-release-verify-')),dir=join(root,'assets'),data=Buffer.from('অসমীয়া'),assets=[{path:'index.html',bytes:data.length,sha256:hash(data)}];
 const manifest={schema:1,sourceCommit:commit,authorization:'REVIEW_ONLY_NOT_DEPLOYABLE',assets,treeSha256:hash(JSON.stringify(assets))};
 try{await mkdir(dir);await writeFile(join(dir,'index.html'),data);await writeFile(join(root,'manifest.json'),JSON.stringify(manifest));await task({root,dir,assets,manifest,data});}finally{await rm(root,{recursive:true,force:true});}
}
test('staged candidate exact source and bytes verify with static size report only',async()=>fixture(async f=>{
 const report=await verifyStagedTree(f.root,commit,f.assets);
 assert.deepEqual(report,{sourceCommit:commit,authorization:'REVIEW_ONLY_NOT_DEPLOYABLE',treeSha256:f.manifest.treeSha256,fileCount:1,totalBytes:f.data.length,largestAssetBytes:f.data.length,workersFreeStaticAssetSizeFit:true,pagesDashboardSizeFit:true});
}));
test('same-size asset corruption and self-consistent forged manifest rejected',async()=>fixture(async f=>{
 const changed=Buffer.alloc(f.data.length,97);await writeFile(join(f.dir,'index.html'),changed);
 await assert.rejects(verifyStagedTree(f.root,commit,f.assets),/digest mismatch/);
 const assets=[{...f.assets[0],sha256:hash(changed)}];await writeFile(join(f.root,'manifest.json'),JSON.stringify({...f.manifest,assets,treeSha256:hash(JSON.stringify(assets))}));
 await assert.rejects(verifyStagedTree(f.root,commit,f.assets),/Manifest does not match/);
}));
test('additional root entries, unexpected asset, symlink and missing asset refused',async()=>fixture(async f=>{
 await writeFile(join(f.root,'extra'),'x');await assert.rejects(verifyStagedTree(f.root,commit,f.assets),/root entries/);await rm(join(f.root,'extra'));
 await writeFile(join(f.dir,'extra'),'x');await assert.rejects(verifyStagedTree(f.root,commit,f.assets),/inventory mismatch/);await rm(join(f.dir,'extra'));
 await rm(join(f.dir,'index.html'));await assert.rejects(verifyStagedTree(f.root,commit,f.assets),/inventory mismatch/);
 await symlink(join(f.root,'manifest.json'),join(f.dir,'index.html'));await assert.rejects(verifyStagedTree(f.root,commit,f.assets),/non-regular/);
}));
test('invalid source commit, traversal and unauthorized manifest state refused',async()=>fixture(async f=>{
 await assert.rejects(verifyStagedTree(f.root,'main',f.assets),/full source/);
 await assert.rejects(verifyStagedTree(f.root,commit,[{...f.assets[0],path:'../escape'}]),/Invalid expected/);
 await writeFile(join(f.root,'manifest.json'),JSON.stringify({...f.manifest,authorization:'APPROVED'}));await assert.rejects(verifyStagedTree(f.root,commit,f.assets),/Manifest does not match/);
}));
