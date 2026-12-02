// Read-only external package audit. No download, installation, filesystem extraction or evaluation.
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {readBounded,outsideRepo,parseJson} from './local-bundle.mjs';
const MAX_ARCHIVE=25*1024*1024,MAX_MEMBER=32*1024*1024,MAX_LIST=1024*1024;
export const RUNTIME_ARCHIVE_PIN=Object.freeze({
 name:'onnxruntime-web',version:'1.23.2',
 integrity:'sha512-T09JUtMn+CZLk3mFwqiH0lgQf+4S7+oYHHtk6uhaYAAJI95bTcKi5bOOZYwORXfS/RLZCjDDEXGWIuOCAFlEjg==',
 wasm:Object.freeze({
 'ort-wasm-simd-threaded.wasm':'45eaee27761ad883742a8d4b8fce1538d60ce43b51adf1726fafccc59b8c1a15',
 'ort-wasm-simd-threaded.asyncify.wasm':'babec0bbddb6d3082623b99b7e1391b75e0729bcca076ff8424d7753af97fada',
 'ort-wasm-simd-threaded.jsep.wasm':'ac0d8f1cfbf2732420ad78a86072b8507253c63885a61c3fd640b3055256d31d'
 })
});
const artifactPattern=/^package\/dist\/(?:ort\.wasm(?:[.-][a-zA-Z0-9_-]+)*\.(?:mjs|js)|ort-wasm-simd-threaded(?:\.[a-zA-Z0-9_-]+)*\.(?:mjs|wasm))$/;
function tar(bytes,args,maxBuffer){
 const result=spawnSync('/usr/bin/tar',[...args,'--gzip','--file=-'],{input:bytes,maxBuffer,timeout:30000,killSignal:'SIGKILL',env:{PATH:'/usr/bin:/bin',LANG:'C',LC_ALL:'C'}});
 if(result.error||result.status!==0||result.signal)throw new Error('Bounded archive inspection failed',{cause:result.error});
 return result.stdout;
}
function member(bytes,path,limit=MAX_MEMBER){
 // Fixed admitted names only, no wildcard or disk extraction.
 if(path!=='package/package.json'&&!artifactPattern.test(path))throw new Error('Archive member outside allowlist');
 const result=spawnSync('/usr/bin/tar',['--extract','--to-stdout','--gzip','--file=-','--no-wildcards','--occurrence=1','--',path],{input:bytes,maxBuffer:limit,timeout:30000,killSignal:'SIGKILL',env:{PATH:'/usr/bin:/bin',LANG:'C',LC_ALL:'C'}});
 if(result.error||result.status!==0||result.signal||!result.stdout?.length||result.stdout.length>limit)throw new Error('Invalid bounded archive member: '+path,{cause:result.error});
 return result.stdout;
}
// Generic helper only for controlled synthetic fixtures; the real entrypoint uses immutable pin.
export function auditArchive(input,pin){
 if(!(input instanceof Uint8Array)||input.length<1||input.length>MAX_ARCHIVE||!pin||typeof pin.integrity!=='string'||!/^sha512-[A-Za-z0-9+/]{86}==$/.test(pin.integrity)||typeof pin.name!=='string'||typeof pin.version!=='string'||!pin.wasm||typeof pin.wasm!=='object')throw new Error('Invalid archive review input');
 const expectedWasm=Object.entries(pin.wasm);
 if(expectedWasm.length<1||expectedWasm.length>8||!expectedWasm.some(([name])=>name==='ort-wasm-simd-threaded.wasm')||expectedWasm.some(([name,hash])=>!artifactPattern.test('package/dist/'+name)||!name.endsWith('.wasm')||!(/^[a-f0-9]{64}$/).test(hash)))throw new Error('Invalid WASM evidence');
 const bytes=Buffer.from(input);
 const integrity='sha512-'+createHash('sha512').update(bytes).digest('base64');
 if(integrity!==pin.integrity)throw new Error('Archive SHA-512 integrity mismatch');
 const paths=tar(bytes,['--list'],MAX_LIST).toString('utf8').split('\n').filter(Boolean);
 const chosen=paths.filter(path=>path==='package/package.json'||artifactPattern.test(path));
 if(chosen.length<4||chosen.length>32||new Set(chosen).size!==chosen.length||!chosen.includes('package/package.json')||!chosen.includes('package/dist/ort-wasm-simd-threaded.mjs')||!chosen.some(p=>p.startsWith('package/dist/ort.wasm.')&&(p.endsWith('.mjs')||p.endsWith('.js'))))throw new Error('Incomplete or ambiguous runtime archive inventory');
 for(const [name] of expectedWasm)if(!chosen.includes('package/dist/'+name))throw new Error('Expected WASM member missing: '+name);
 const pkg=parseJson(member(bytes,'package/package.json',65536));
 if(pkg.name!==pin.name||pkg.version!==pin.version||pkg.license!=='MIT'||!Object.hasOwn(pkg.exports??{},'./wasm'))throw new Error('Unexpected archive package identity or exports');
 const artifacts=[];
 for(const path of chosen.filter(p=>p!=='package/package.json').sort()){
  const content=member(bytes,path);
  const name=path.slice('package/dist/'.length),sha256=createHash('sha256').update(content).digest('hex');
  const expected=expectedWasm.find(([n])=>n===name);
  if(expected&&sha256!==expected[1])throw new Error('Observed WASM digest mismatch: '+name);
  artifacts.push(Object.freeze({name,bytes:content.length,sha256,ownerDigestMatched:Boolean(expected)}));
 }
 return Object.freeze({name:pkg.name,version:pkg.version,license:pkg.license,archiveBytes:bytes.length,integrity,wasmExport:pkg.exports['./wasm'],artifacts:Object.freeze(artifacts),notice:'Read-only archive identity and candidate inventory; import graph, rights and actual execution not approved.'});
}
export async function auditPinnedRuntimeArchive(path,repository=fileURLToPath(new URL('../../',import.meta.url))){
 if(process.env.CI)throw new Error('Actual external runtime archive review prohibited in CI');
 const external=await outsideRepo(path,repository);
 return auditArchive(await readBounded(external,MAX_ARCHIVE),RUNTIME_ARCHIVE_PIN);
}
async function main(){
 const [path,...extra]=process.argv.slice(2);
 if(!path||extra.length)throw new Error('Usage: pnpm model:inspect:xlit-runtime <external-reviewed-tarball>');
 console.log(JSON.stringify(await auditPinnedRuntimeArchive(path),null,2));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
