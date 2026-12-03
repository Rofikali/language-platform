import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyPageRequest} from '../infra/page-network-evidence.mjs';
import {HTTP_TYPES} from '../public/static-assets.js';
const origin='http://127.0.0.1:12345';
const classify=(url,fields={})=>classifyPageRequest({url,method:'GET',...fields},origin);
test('page network evidence accepts every canonical static HTTP path',()=>{
 for(const path of Object.keys(HTTP_TYPES))assert.equal(classify(origin+path),'static-get');
});
test('page network evidence refuses external and unlisted requests',()=>{
 for(const url of ['https://example.invalid/','http://127.0.0.1:12346/'])assert.equal(classify(url),'external-origin');
 for(const path of ['/upload','/_headers','/private.txt','/app.js/extra','/unknown','/research/model.onnx'])assert.equal(classify(origin+path),'unlisted-path');
});
test('page network evidence refuses noncanonical URL, including query or credentials',()=>{
 for(const suffix of ['/app.js?fixture=PRIVATE_SYNTHETIC','/app.js?','/app.js#','/app.js#fragment','/./app.js'])assert.equal(classify(origin+suffix),'noncanonical-url');
 assert.equal(classify('http://user@127.0.0.1:12345/app.js'),'noncanonical-url');
});
test('page network evidence refuses method and body independently',()=>{
 for(const method of ['POST','PUT','HEAD','OPTIONS','DELETE','get'])assert.equal(classify(origin+'/',{method}),'non-get');
 for(const fields of [{hasPostData:true},{postData:''},{postData:'synthetic'},{postDataEntries:[{}]}])assert.equal(classify(origin+'/',fields),'request-body');
});
test('page network evidence distinguishes non-HTTP and malformed observations',()=>{
 for(const url of ['blob:'+origin+'/id','data:text/plain,synthetic','about:blank'])assert.equal(classify(url),'non-http');
 assert.equal(classify('not a URL'),'invalid');assert.equal(classifyPageRequest(null,origin),'invalid');
});

test('conventional favicon probe is separately classified, never a static asset',()=>{
 assert.equal(classify(origin+'/favicon.ico'),'favicon-probe');
 assert.equal(Object.hasOwn(HTTP_TYPES,'/favicon.ico'),false);
 assert.equal(classify(origin+'/favicon.ico?x=synthetic'),'noncanonical-url');
 assert.equal(classify(origin+'/favicon.ico',{method:'POST'}),'non-get');
 assert.equal(classify(origin+'/favicon.ico',{hasPostData:true}),'request-body');
 assert.equal(classify(origin+'/favicon.ico/'),'unlisted-path');
});
