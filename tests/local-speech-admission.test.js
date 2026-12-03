import test from 'node:test';import assert from 'node:assert/strict';
import {localRecognition,startLocalRecognition} from '../research/audio-speech/speech.js';
class Recognition {
 static async available(options){assert.deepEqual(options,{langs:['as-IN'],processLocally:true});return 'available';}
 processLocally=false; starts=0;
 start(){this.starts++;}
}
test('local speech requires positive readback after configuration and before start',async()=>{
 const r=await localRecognition(Recognition,'as-IN');assert.equal(r.processLocally,true);assert.equal(r.lang,'as-IN');startLocalRecognition(r);assert.equal(r.starts,1);
 r.processLocally=false;assert.throws(()=>startLocalRecognition(r),/did not accept/);assert.equal(r.starts,1);
});
test('silent local-flag setter and nonboolean local flag are refused',async()=>{
 class Ignored{static available=Recognition.available;get processLocally(){return false;}set processLocally(value){}start(){throw Error('must not start');}}
 await assert.rejects(localRecognition(Ignored,'as-IN'),/did not accept/);
 assert.throws(()=>startLocalRecognition({processLocally:'true',start(){throw Error('must not start');}}),/did not accept/);
});
test('unsupported, unavailable and rejected capability checks never start',async()=>{
 class Unavailable extends Recognition{static async available(){return 'downloadable';}}
 class Rejected extends Recognition{static async available(){throw Error('availability failed');}}
 await assert.rejects(localRecognition(Unavailable,'as-IN'),/pack unavailable/);
 await assert.rejects(localRecognition(Rejected,'as-IN'),/availability failed/);
 await assert.rejects(localRecognition(class {},'as-IN'),/unavailable/);
});
