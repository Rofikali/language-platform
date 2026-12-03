import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const baseline='0503e0f5fa643e5f56e8f88c42a7a89a852bb0b6';
const root=new URL('../docs/releases/free/',import.meta.url);
const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');
const git=args=>execFileSync('git',args,{maxBuffer:26*1024*1024});
test('observed v25 acceptance record binds exact historical Git public blobs',async()=>{
 const m=JSON.parse(await readFile(new URL('observed-candidate-0074.json',root),'utf8'));
 assert.deepEqual(Object.keys(m).sort(),['schema','sourceCommit','authorization','assets','treeSha256'].sort());
 assert.equal(m.schema,1);assert.equal(m.sourceCommit,baseline);assert.equal(m.authorization,'REVIEW_ONLY_NOT_DEPLOYABLE');
 assert.equal(git(['rev-parse',baseline+'^{commit}']).toString().trim(),baseline);
 const rows=git(['ls-tree','-r','-z',baseline,'--','public/']).toString().split('\0').filter(Boolean);
 const actual=new Map();
 for(const row of rows){
  const match=/^100644 blob ([a-f0-9]{40})\tpublic\/([a-zA-Z0-9_.-]+)$/.exec(row);assert.ok(match);assert.ok(!actual.has(match[2]));
  const bytes=git(['cat-file','blob',match[1]]);
  actual.set(match[2],{path:match[2],bytes:bytes.length,sha256:sha256(bytes)});
 }
 assert.equal(actual.size,18);assert.equal(m.assets.length,actual.size);
 assert.deepEqual(m.assets.map(x=>x.path).sort(),[...actual.keys()].sort());
 assert.deepEqual(m.assets,m.assets.map(x=>actual.get(x.path)));
 assert.equal(m.treeSha256,sha256(JSON.stringify(m.assets)));
 assert.equal(m.treeSha256,'31cb685003535930d34a2c3a97123e23779101630ff1a37d541b2c4fed66e555');
 const packet=await readFile(new URL('current-acceptance-v25.md',root),'utf8');
 assert.ok(packet.includes(baseline));assert.ok(packet.includes(m.treeSha256));
 for(const a of m.assets)assert.ok(packet.includes('| `'+a.path+'` | '+a.bytes+' | PENDING |'));
 assert.match(packet,/NOT AUTHORIZED \/ NOT DEPLOYED/);
});
