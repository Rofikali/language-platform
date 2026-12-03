import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {PUBLIC_FILES} from '../public/static-assets.js';
const root=new URL('../docs/releases/free/',import.meta.url);
test('consolidated notice remains review only outside public and preserves pending facts',async()=>{
 const text=await readFile(new URL('notice-review-v2.html',root),'utf8');
 assert.match(text,/PRE-LAUNCH DRAFT — NOT APPROVED FOR PUBLICATION/);
 assert.match(text,/name="robots" content="noindex,nofollow"/);
 assert.match(text,/default-src 'none'/);
 assert.doesNotMatch(text,/<(?:script|iframe|img|link|form|object|embed|style|video|audio)\b/i);
 assert.doesNotMatch(text,/\b(?:src|srcset|on\w+)\s*=/i);
 const ids=[...text.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 for(const match of text.matchAll(/\bhref="([^"]+)"/g))assert.ok(match[1].startsWith('#')&&ids.includes(match[1].slice(1)));
 for(const phrase of ['United States and Europe','12 calendar months past the last support interaction','30 additional days','monthly','Owner notice decision remains pending','not part of proposed public wording','No speech recognition, microphone or WAV analysis'])assert.ok(text.includes(phrase),phrase);
 assert.ok(!PUBLIC_FILES.includes('notice-review-v2.html'));
 assert.ok(!(await readdir(new URL('../public/',import.meta.url))).includes('notice-review-v2.html'));
});
