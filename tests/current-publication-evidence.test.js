import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {PUBLIC_FILES} from '../public/static-assets.js';
const hash=b=>createHash('sha256').update(b).digest('hex');
test('recorded review-only publication manifest matches exact historical Git blobs',()=>{
 const m=JSON.parse(readFileSync(new URL('../docs/releases/free/observed-candidate-0114.json',import.meta.url),'utf8'));
 assert.equal(m.sourceCommit,'b4eb06e6569236fce99cfaf0a65910344c15319e');
 assert.equal(m.authorization,'REVIEW_ONLY_NOT_DEPLOYABLE');
 assert.deepEqual(m.assets.map(a=>a.path),PUBLIC_FILES);
 const rows=m.assets.map(a=>{const bytes=execFileSync('git',['show',m.sourceCommit+':public/'+a.path],{maxBuffer:26*1024*1024});return {path:a.path,bytes:bytes.length,sha256:hash(bytes)};});
 assert.deepEqual(rows,m.assets);assert.equal(hash(JSON.stringify(rows)),m.treeSha256);
});
