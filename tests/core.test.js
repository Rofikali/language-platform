import test from 'node:test';import assert from 'node:assert/strict';import {layouts,insertText,deletePrevious} from '../public/text.js';import {localRecognition} from '../research/audio-speech/speech.js';
test('Assamese palette preserves distinct ra and wa and numerals',()=>{for(const k of ['ৰ','ৱ','০','৯','্','ি'])assert.ok(layouts['as-IN'].includes(k));assert.notEqual('ৰ','র');});
test('insertion replaces selection and preserves UTF-16 offsets',()=>assert.deepEqual(insertText('abc',1,2,'অসমীয়া'),{text:'aঅসমীয়াc',cursor:1+'অসমীয়া'.length}));
test('delete grapheme',()=>assert.deepEqual(deletePrevious('aকি',3,3),{text:'a',cursor:1}));
test('delete selection',()=>assert.deepEqual(deletePrevious('abc',1,2),{text:'ac',cursor:1}));
test('empty deletion',()=>assert.deepEqual(deletePrevious('',0,0),{text:'',cursor:0}));
test('speech unavailable fails closed',async()=>{await assert.rejects(localRecognition(undefined,'as-IN'));await assert.rejects(localRecognition(class {static async available(){return 'available';}},'as-IN'));});
test('pack missing does not start speech',async()=>{class R{processLocally=false;static async available(){return 'downloadable';}}await assert.rejects(localRecognition(R,'as-IN'));});
test('speech requires local flag, language and final results',async()=>{class R{processLocally=false;static async available(args){assert.deepEqual(args,{langs:['as-IN'],processLocally:true});return 'available';}}const r=await localRecognition(R,'as-IN');assert.equal(r.processLocally,true);assert.equal(r.lang,'as-IN');assert.equal(r.interimResults,false);});
