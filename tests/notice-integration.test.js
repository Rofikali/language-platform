import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {assertNoDraftNotice,assertReleaseState,assertApprovedBuild} from '../infra/cloudflare-git-preflight.mjs';
test('draft notice marker independently blocks authorization and ordinary content does not',()=>{
 assert.throws(()=>assertNoDraftNotice('<section data-release-notice-status="draft">'),/draft public notice/);
 assert.throws(()=>assertNoDraftNotice('PRE-LAUNCH DRAFT — NOT APPROVED FOR PUBLICATION'),/draft public notice/);
 assert.doesNotThrow(()=>assertNoDraftNotice('<section>Accepted notice fixture</section>'));
});
function assertNoticeState(html,register,config,approvedWording){
 assertReleaseState(register,config);
 if(approvedWording){
  assert.match(html,/data-release-notice-status="accepted"/);
  assert.doesNotThrow(()=>assertNoDraftNotice(html));
 }else{
  assert.equal(register.authorization,'NOT_AUTHORIZED');
  assert.throws(()=>assertNoDraftNotice(html),/draft public notice/);
 }
}
test('accepted wording is independent of deployment authorization',async()=>{
 const register=JSON.parse(await readFile('docs/releases/free/scope-register.json','utf8'));
 const config=JSON.parse(await readFile('wrangler.jsonc','utf8'));
 const draft={...register,authorization:'NOT_AUTHORIZED',gates:register.gates.map((g,i)=>({...g,state:i===0?'APPROVED':'PENDING'}))};
 const final={...register,authorization:'AUTHORIZED',gates:register.gates.map(g=>({...g,state:'APPROVED'}))};
 const d='<section data-release-notice-status="draft">',a='<section data-release-notice-status="accepted">';
 assertNoticeState(d,draft,{...config,workers_dev:false},false);
 assertNoticeState(a,draft,{...config,workers_dev:false},true);
 assertNoticeState(a,final,{...config,workers_dev:true},true);
 assert.throws(()=>assertNoticeState(a,draft,{...config,workers_dev:false},false));
 assert.throws(()=>assertNoticeState(d,final,{...config,workers_dev:true},true));
 const commit='a'.repeat(40),tree='b'.repeat(64);
 const env={WORKERS_CI_BRANCH:'production/free',WORKERS_CI_COMMIT_SHA:commit,LP_APPROVED_COMMIT:commit,LP_APPROVED_TREE_SHA256:tree};
 assert.throws(()=>assertApprovedBuild({register:draft,config:{...config,workers_dev:false},commit,tree,env}),/release register is not authorized/);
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
 const register=JSON.parse(await readFile('docs/releases/free/scope-register.json','utf8'));
 const config=JSON.parse(await readFile('wrangler.jsonc','utf8'));
 const {answers}=JSON.parse(await readFile('docs/releases/free/final-owner-acceptance-2026-12-06.json','utf8'));
 assertNoticeState(html,register,config,answers.notices.finalWordingApproved&&answers.notices.assameseMeaningSatisfied&&answers.notices.publicPoliciesApproved);
});

test('owner-approved wording and support record retain conditional publication',async()=>{
 const {answers}=JSON.parse(await readFile('docs/releases/free/final-owner-acceptance-2026-12-06.json','utf8'));
 const html=await readFile('public/index.html','utf8');
 assert.equal(answers.notices.finalWordingApproved,true);assert.equal(answers.notices.assameseMeaningSatisfied,true);
 assert.equal(answers.support.onlyAuthorizedPerson,true);assert.equal(answers.support.monthlyReviewAnd12MonthRetention,true);
 assert.equal(answers.operator.personalCapacity,'Not sure');assert.equal(answers.operator.commercialProfessionalActivity,'Not sure');assert.equal(answers.operator.legalAdviceOrOfficialClarification,'No');
 assert.equal(answers.authorization.deployOnceObligationsAndExactSourceAcceptanceSatisfied,true);
 const register=JSON.parse(await readFile('docs/releases/free/scope-register.json','utf8'));
 for(const id of ['language','support'])assert.equal(register.gates.find(g=>g.id===id).state,'APPROVED');
 assert.match(html,/data-release-notice-status="accepted"/);
 assert.doesNotThrow(()=>assertNoDraftNotice(html));
});
