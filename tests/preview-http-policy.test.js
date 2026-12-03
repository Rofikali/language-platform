import test from 'node:test';
import assert from 'node:assert/strict';
import {HTTP_TYPES} from '../public/static-assets.js';
import {admitPreviewRequest as admit} from '../infra/preview-http-policy.mjs';
test('preview admits exactly registered raw targets',()=>{
 for(const target of Object.keys(HTTP_TYPES))assert.equal(admit('GET',target,{}),200);
});
test('preview refuses raw aliases and unlisted targets without normalization',()=>{
 for(const target of ['/app.js?','/app.js?x=synthetic','/app.js#x','/./app.js','/x/../app.js','/%61pp.js','//app.js','http://localhost/app.js','/_headers','/favicon.ico','/package.json','__proto__','toString',undefined])assert.equal(admit('GET',target,{}),404);
});
test('preview refuses every tested non-GET method',()=>{
 for(const method of ['HEAD','POST','PUT','DELETE','OPTIONS','CONNECT','TRACE','get',undefined])assert.equal(admit(method,'/',{}),405);
});
test('preview refuses framed bodies and accepts only explicit zero length',()=>{
 for(const headers of [{'content-length':'1'},{'content-length':'00'},{'content-length':'-1'},{'transfer-encoding':'chunked'},{'transfer-encoding':''},{'content-length':'0','transfer-encoding':'chunked'},null])assert.equal(admit('GET','/',headers),400);
 assert.equal(admit('GET','/',{'content-length':'0'}),200);
});
