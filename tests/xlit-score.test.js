import test from 'node:test';
import assert from 'node:assert/strict';
import {scoreRows} from '../research/xlit/score.mjs';
const row=(roman,references,candidates)=>({roman,references,candidates});
test('Xlit scoring: ranked matches, missing candidate, multiple references, micro CER',()=>{
 const result=scoreRows([row('a',['ক'],['ক']),row('b',['গ','ঘ'],['খ','ঘ']),row('c',['চ'],[])]);
 assert.deepEqual(result,{rows:3,missing:1,top1:1/3,top3:2/3,top5:2/3,errors:2,referenceUnits:3,cer:2/3});
});
test('Xlit scoring: rank five and tie reference order',()=>{
 const result=scoreRows([row('a',['ক','ককক'],['কক','খ','গ','ঘ','ক'])]);
 assert.equal(result.top3,0);assert.equal(result.top5,1);assert.equal(result.errors,1);assert.equal(result.referenceUnits,1);
});
test('Xlit scoring: code points, distinct Assamese characters and insertion errors',()=>{
 assert.equal(scoreRows([row('a',['ৰ'],['র'])]).cer,1);
 assert.equal(scoreRows([row('a',['ক'],['ককক'])]).cer,2);
 assert.equal(scoreRows([row('a',['কি'],['ক'])]).cer,0.5);
});
test('Xlit scoring: bounds, duplicates and invalid input fail closed',()=>{
 for(const rows of [[],Array(257).fill(row('a',['ক'],[])),[row('a',[],[])],[row('a',['ক'],['ক','ক'])],[row('a',['ক'],['x'])],[row('a',['ক'.repeat(129)],[])],[row('a',['ক'],[]),row('A',['খ'],[])],[row('a!',['ক'],[])],[row('a',['ক'],['ক','খ','গ','ঘ','চ','ছ'])]])assert.throws(()=>scoreRows(rows));
});

test('Xlit scoring rejects sparse reference or candidate arrays',()=>{assert.throws(()=>scoreRows([row('a',Array(1),[])]));assert.throws(()=>scoreRows([row('a',['ক'],Array(1))]));});
