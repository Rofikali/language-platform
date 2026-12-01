// Strict local PCM16 WAV research input; no resampling assumption.
export const MAX_SECONDS=30, RATE=16000, MAX_WAV_BYTES=2*1024*1024;
export function readPcmWav(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.byteLength<12||bytes.byteLength>MAX_WAV_BYTES)throw new RangeError('Bounded WAV bytes required');
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),tag=i=>String.fromCharCode(...bytes.subarray(i,i+4));
 if(tag(0)!=='RIFF'||tag(8)!=='WAVE'||v.getUint32(4,true)!==bytes.length-8)throw new Error('Invalid RIFF/WAVE container');
 let fmt=null,data=null;
 for(let pos=12;pos<bytes.length;){if(bytes.length-pos<8)throw new Error('Truncated chunk');const id=tag(pos),n=v.getUint32(pos+4,true),start=pos+8,end=start+n,next=end+(n%2);if(next>bytes.length)throw new Error('Truncated chunk data');
  if(id==='fmt '){if(fmt||n!==16)throw new Error('Unsupported format chunk');fmt={format:v.getUint16(start,true),channels:v.getUint16(start+2,true),rate:v.getUint32(start+4,true),byteRate:v.getUint32(start+8,true),align:v.getUint16(start+12,true),bits:v.getUint16(start+14,true)};}
  if(id==='data'){if(data)throw new Error('Duplicate data chunk');data={start,n};}pos=next;
 }
 if(!fmt||!data||fmt.format!==1||![1,2].includes(fmt.channels)||fmt.rate!==RATE||fmt.bits!==16||fmt.align!==2*fmt.channels||fmt.byteRate!==RATE*fmt.align||data.n%fmt.align)throw new Error('Expected 16 kHz mono/stereo PCM16 WAV');
 const count=data.n/fmt.align;if(!count||count>RATE*MAX_SECONDS)throw new RangeError('Audio duration outside research budget');
 const samples=new Float32Array(count);for(let i=0;i<count;i++){let sum=0;for(let c=0;c<fmt.channels;c++)sum+=v.getInt16(data.start+i*fmt.align+c*2,true)/32768;samples[i]=sum/fmt.channels;}
 return {sampleRate:RATE,samples};
}
