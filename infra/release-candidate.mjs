// Creates a review-only candidate from committed Git blobs, never deploys.
import {execFileSync} from 'node:child_process';
import {mkdtemp, mkdir, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const allowed=['_headers','app.js','audio-analysis.js','audio-energy.js','audio-ui.js','audio-wav.js','audio-worker.js','documents.js','icon.svg','index.html','keyboard.js','manifest.webmanifest','offline-policy.js','offline.js','speech.js','style.css','sw.js','text.js'];
const git=(args,options={})=>execFileSync('git',args,{maxBuffer:26*1024*1024,...options});
const sha=git(['rev-parse','HEAD'],{encoding:'utf8'}).trim();
assert.match(sha,/^[a-f0-9]{40}$/);
assert.equal(git(['status','--porcelain','--untracked-files=all'],{encoding:'utf8'}).trim(),'','Candidate requires a clean worktree');
const entries=git(['ls-tree','-r','-z',sha,'--','public/'],{encoding:'utf8'}).split('\0').filter(Boolean);
const blobs=new Map();
for(const entry of entries){
 const m=/^100644 blob ([a-f0-9]{40})\tpublic\/([a-zA-Z0-9_.-]+)$/.exec(entry);
 assert.ok(m,'Non-regular, nested, or unexpected public entry: '+entry);
 assert.ok(allowed.includes(m[2]),'Unapproved public file: '+m[2]);
 assert.ok(!blobs.has(m[2]),'Duplicate asset');
 const bytes=git(['cat-file','blob',m[1]]);
 assert.ok(bytes.length<=25*1024*1024,'Asset exceeds 25 MiB: '+m[2]);
 blobs.set(m[2],bytes);
}
assert.deepEqual([...blobs.keys()].sort(),[...allowed].sort());
assert.match(blobs.get('_headers').toString('utf8'),/X-Robots-Tag:\s*noindex/);
assert.match(blobs.get('_headers').toString('utf8'),/connect-src 'self'/);
assert.match(blobs.get('index.html').toString('utf8'),/content="noindex,nofollow"/);
const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');
const assets=allowed.map(path=>({path,bytes:blobs.get(path).length,sha256:sha256(blobs.get(path))}));
const manifest={schema:1,sourceCommit:sha,authorization:'REVIEW_ONLY_NOT_DEPLOYABLE',assets,treeSha256:sha256(JSON.stringify(assets))};
const destination=await mkdtemp(join(tmpdir(),'language-platform-review-'));const dir=join(destination,'assets');await mkdir(dir);
for(const a of assets)await writeFile(join(dir,a.path),blobs.get(a.path),{flag:'wx',mode:0o644});
await writeFile(join(destination,'manifest.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({destination,...manifest},null,2));
