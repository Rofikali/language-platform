import test from 'node:test';
import assert from 'node:assert/strict';
import {assertZeroAuditResult,prepareBuild} from '../infra/cloudflare-build-prepare.mjs';
const identity={commit:'a'.repeat(40),tree:'b'.repeat(64)};
function fixture(failAt){
 const calls=[],steps={};
 for(const key of ['preflight','checkPin','audit','install','verifyInstalled'])steps[key]=async()=>{calls.push(key);if(key===failAt)throw Error('synthetic refusal: '+key);return key==='preflight'?identity:undefined;};
 return {calls,steps};
}
test('approved synthetic preparation sequence checks authorization twice, no live deploy action',async()=>{
 const f=fixture();assert.deepEqual(await prepareBuild(f.steps),identity);
 assert.deepEqual(f.calls,['preflight','checkPin','audit','install','verifyInstalled','preflight']);
});
test('refusal or failed stage prevents later preparation actions',async()=>{
 const order=['preflight','checkPin','audit','install','verifyInstalled'];
 for(const stage of order){const f=fixture(stage);await assert.rejects(()=>prepareBuild(f.steps),/synthetic refusal/);assert.deepEqual(f.calls,order.slice(0,order.indexOf(stage)+1));}
});
test('source change during synthetic preparation refuses',async()=>{
 const f=fixture();let count=0;f.steps.preflight=async()=>++count===1?identity:{...identity,tree:'c'.repeat(64)};
 await assert.rejects(()=>prepareBuild(f.steps),/Source identity changed/);
});
test('audit parser fails closed on unknown metadata, advisory or nonzero status',()=>{
 const data={metadata:{totalDependencies:134,vulnerabilities:{info:0,low:0,moderate:0,high:0,critical:0}},advisories:{}};
 const result=x=>({status:0,stdout:JSON.stringify(x)});
 assert.equal(assertZeroAuditResult(result(data)).total,134);
 for(const r of [{status:1,stdout:JSON.stringify(data)},{status:0,stdout:'invalid'},result({}),result({...data,error:{message:'unknown'}}),result({...data,advisories:{x:{severity:'high'}}}),result({...data,metadata:{...data.metadata,vulnerabilities:{...data.metadata.vulnerabilities,high:1}}}),result({...data,metadata:{...data.metadata,totalDependencies:0}})])assert.throws(()=>assertZeroAuditResult(r));
});
