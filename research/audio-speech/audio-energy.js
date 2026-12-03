// Original scalar WASM emitter; fixed one-page memory, sumSquares(n:i32)->f64.
const section=(id,bytes)=>[id,bytes.length,...bytes]; // sections <128 bytes
const instructions=[
0x02,0x40,0x03,0x40, // block, loop
0x20,0x01,0x20,0x00,0x4f,0x0d,0x01, // i >= n, break
0x20,0x01,0x41,0x02,0x74,0x2a,0x02,0x00,0xbb, // load f32 at i*4, promote
0x22,0x03,0x20,0x03,0xa2,0x20,0x02,0xa0,0x21,0x02, // square and accumulate
0x20,0x01,0x41,0x01,0x6a,0x21,0x01,0x0c,0x00, // increment, loop
0x0b,0x0b,0x20,0x02,0x0b];
const body=[2,1,0x7f,2,0x7c,...instructions];
const name=s=>[s.length,...Array.from(s,c=>c.charCodeAt(0))];
export const wasmBytes=Uint8Array.from([0,97,115,109,1,0,0,0,...section(1,[1,0x60,1,0x7f,1,0x7c]),...section(3,[1,0]),...section(5,[1,1,1,1]),...section(7,[2,...name('memory'),2,0,...name('sumSquares'),0,0]),...section(10,[1,body.length,...body])]);
export const MAX_SAMPLES=16384;
function validate(samples){if(!(samples instanceof Float32Array)||samples.length>MAX_SAMPLES)throw new RangeError('Expected Float32Array of at most 16384 samples');for(const x of samples){if(!Number.isFinite(x)||Math.abs(x)>1)throw new RangeError('PCM must be finite and normalized');}}
export function jsRms(samples){validate(samples);let sum=0;for(const x of samples)sum+=x*x;return samples.length?Math.sqrt(sum/samples.length):0;}
export function createWasmRms(){const instance=new WebAssembly.Instance(new WebAssembly.Module(wasmBytes));const view=new DataView(instance.exports.memory.buffer);return samples=>{validate(samples);if(!samples.length)return 0;for(let i=0;i<samples.length;i++)view.setFloat32(i*4,samples[i],true);return Math.sqrt(instance.exports.sumSquares(samples.length)/samples.length);};}
