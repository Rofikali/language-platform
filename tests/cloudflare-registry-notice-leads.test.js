import test from 'node:test';
import assert from 'node:assert/strict';
import {lockedIntegrity,compareRegistryMetadata,collectRegistryNoticeLeads} from '../infra/cloudflare-registry-notice-leads.mjs';
const integrity='sha512-'+'A'.repeat(86)+'==';
const row={name:'@fixture/example',version:'1.2.3',declaredLicense:'MIT',notices:[]};
const key=row.name+'@'+row.version;
const lock="lockfileVersion: '9.0'\npackages:\n  '"+key+"':\n    resolution: {integrity: "+integrity+"}\nsnapshots:\n";
const meta={name:row.name,version:row.version,license:'MIT',dist:{integrity},repository:{url:'git+https://github.com/example/project.git',directory:'packages/example'},gitHead:'a'.repeat(40)};
test('narrow lock reader requires exact version and supported integrity record',()=>{
 assert.equal(lockedIntegrity(lock,key),integrity);assert.equal(lockedIntegrity(lock,'@fixture/example@1.2.4'),null);
 assert.equal(lockedIntegrity(lock.replace('sha512-','sha1-'),key),null);
 assert.equal(lockedIntegrity(lock.replace('snapshots:',"  '"+key+"':\n    resolution: {integrity: "+integrity+"}\nsnapshots:"),key),null);
});
test('registry match is metadata only and rejects identity/integrity/license mismatch',()=>{
 assert.equal(compareRegistryMetadata(row,integrity,meta).state,'METADATA_MATCH');
 assert.equal(compareRegistryMetadata(row,integrity,{...meta,version:'1.2.4'}).state,'IDENTITY_MISMATCH');
 assert.equal(compareRegistryMetadata(row,integrity,{...meta,dist:{integrity:'different'}}).state,'INTEGRITY_MISMATCH');
 assert.equal(compareRegistryMetadata(row,integrity,{...meta,license:'GPL-3.0'}).state,'LICENSE_METADATA_MISMATCH');
 const lead=compareRegistryMetadata(row,integrity,{...meta,repository:{url:'https://user:password@example.org/repo',directory:'../outside'},gitHead:'bad'});
 assert.equal(lead.repository,null);assert.equal(lead.repositoryDirectory,null);assert.equal(lead.gitHead,null);
});
test('notice lookup reports unavailable metadata and does not fetch resolved packages',async()=>{
 let count=0;
 const result=await collectRegistryNoticeLeads({packages:[row,{...row,name:'other',notices:[{sha256:'present'}]}]},lock,async()=>{count++;throw Error('fixture');});
 assert.equal(count,1);assert.deepEqual(result,[{package:key,state:'REGISTRY_UNAVAILABLE'}]);
});
