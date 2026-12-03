import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {PUBLIC_FILES} from '../public/static-assets.js';
const root=new URL('../docs/releases/free/',import.meta.url);
test('notice review remains inert, explicitly unapproved and outside public inventory',async()=>{
 const text=await readFile(new URL('notice-review.html',root),'utf8');
 assert.match(text,/PRE-LAUNCH DRAFT — NOT APPROVED FOR PUBLICATION/);
 assert.match(text,/name="robots" content="noindex,nofollow"/);
 assert.match(text,/default-src 'none'/);
 assert.doesNotMatch(text,/<(?:script|iframe|img|link|form|object|embed|style|video|audio)\b/i);
 assert.doesNotMatch(text,/\b(?:src|srcset|on\w+)\s*=/i);
 const ids=[...text.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 for(const id of ['privacy','terms','support','operator'])assert.ok(ids.includes(id));
 for(const m of text.matchAll(/\bhref="([^"]+)"/g))assert.ok(m[1].startsWith('#')&&ids.includes(m[1].slice(1)));
 assert.ok(!PUBLIC_FILES.includes('notice-review.html'));
 assert.ok(!(await readdir(new URL('../public/',import.meta.url))).includes('notice-review.html'));
});
test('notice review aligns with inherited contact, retention, writing scope and unresolved facts',async()=>{
 const [text,policy]=await Promise.all(['notice-review.html','operator-policy-adoption.md'].map(p=>readFile(new URL(p,root),'utf8')));
 const contact=policy.match(/contact: ([^\s]+@[^\s]+)\./i)?.[1];
 assert.ok(contact&&text.includes(contact));
 for(const phrase of ['12 calendar months after the last support interaction','30 additional days','monthly manual review','undo history','not to cache documents','no accounts','Cloudflare Workers static assets','No speech recognition, microphone or WAV analysis','pending verification','not yet assigned'])assert.ok(text.includes(phrase),phrase);
});
