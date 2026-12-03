import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {assertNoDraftNotice} from '../infra/cloudflare-git-preflight.mjs';
test('draft notice marker independently blocks authorization and ordinary content does not',()=>{
 assert.throws(()=>assertNoDraftNotice('<section data-release-notice-status="draft">'),/draft public notice/);
 assert.throws(()=>assertNoDraftNotice('PRE-LAUNCH DRAFT — NOT APPROVED FOR PUBLICATION'),/draft public notice/);
 assert.doesNotThrow(()=>assertNoDraftNotice('<section>Accepted notice fixture</section>'));
});
test('native notice disclosures match review wording and avoid active resources',async()=>{
 const [html,review]=await Promise.all([readFile('public/index.html','utf8'),readFile('docs/releases/free/notice-review-v3-bilingual.html','utf8')]);
 const notices=html.split('<section id="release-notices"')[1].split('</section>')[0];
 for(const id of ['privacy','terms','support','operator']){
  assert.ok(notices.includes('<details id="notice-'+id+'"><summary>'));
  for(const lang of ['as','en']){
   const source=review.split('<section id="'+id+'-'+lang+'"')[1].split('</section>')[0].split('</h2>')[1].trim();
   assert.ok(notices.includes('<div lang="'+lang+'">'+source+'</div>'));
  }
 }
 assert.doesNotMatch(notices,/<(?:script|iframe|form|img|link)\b|\bhref=|\bsrc=|\bon\w+=/i);
 assert.throws(()=>assertNoDraftNotice(html),/draft public notice/);
});
