// Inventory-only evidence from an isolated frozen Linux pnpm installation; no legal conclusions.
import {readdir,readFile,lstat} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const digest=b=>createHash('sha256').update(b).digest('hex');
const namePattern=/^(?:@[a-zA-Z0-9_.-]+\/)?[a-zA-Z0-9_.-]+$/;
const versionPattern=/^[0-9][0-9A-Za-z.+-]{0,127}$/;
const noticePattern=/^(?:licen[cs]e|copying|notice|copyright)(?:[._-].*)?$/i;
const compare=(a,b)=>a<b?-1:a>b?1:0;
async function boundedRegular(path,limit){
 const s=await lstat(path);
 assert.ok(s.isFile()&&!s.isSymbolicLink()&&s.size<=limit,'Expected bounded regular metadata file');
 const b=await readFile(path);assert.equal(b.length,s.size);return b;
}
export async function inspectPackage(root){
 const p=JSON.parse((await boundedRegular(join(root,'package.json'),1024*1024)).toString('utf8'));
 assert.ok(typeof p.name==='string'&&namePattern.test(p.name)&&typeof p.version==='string'&&versionPattern.test(p.version),'Invalid package identity');
 let license=null;
 if(typeof p.license==='string'&&p.license.trim()&&p.license.length<=512&&!/[\u0000-\u001f\u007f]/.test(p.license))license=p.license.trim();
 const notices=[];
 for(const entry of await readdir(root,{withFileTypes:true})){
  if(!noticePattern.test(entry.name))continue;
  if(!entry.isFile()||entry.isSymbolicLink()){notices.push({name:entry.name,state:'NOT_REGULAR'});continue;}
  const s=await lstat(join(root,entry.name));
  if(s.size>2*1024*1024){notices.push({name:entry.name,state:'OVERSIZE'});continue;}
  const b=await boundedRegular(join(root,entry.name),2*1024*1024);
  notices.push({name:entry.name,bytes:b.length,sha256:digest(b)});
 }
 notices.sort((a,b)=>compare(a.name,b.name));
 return {name:p.name,version:p.version,declaredLicense:license,notices};
}
export async function inventoryInstalledToolchain(tool){
 const store=join(tool,'node_modules','.pnpm'),byIdentity=new Map();
 for(const entry of await readdir(store,{withFileTypes:true})){
  if(!entry.isDirectory()||entry.name==='node_modules')continue;
  const nm=join(store,entry.name,'node_modules');
  let packages;try{packages=await readdir(nm,{withFileTypes:true});}catch(e){if(e.code==='ENOENT')continue;throw e;}
  const roots=[];
  for(const p of packages){
   if(!p.isDirectory()||p.name.startsWith('.'))continue;
   const path=join(nm,p.name);
   if(p.name.startsWith('@')){
    for(const q of await readdir(path,{withFileTypes:true}))if(q.isDirectory()&&!q.name.startsWith('.'))roots.push(join(path,q.name));
   }else roots.push(path);
  }
  for(const root of roots){
   const row=await inspectPackage(root),key=row.name+'@'+row.version;
   if(byIdentity.has(key))assert.deepEqual(byIdentity.get(key),row,'Conflicting duplicate installed metadata');
   else byIdentity.set(key,row);
  }
 }
 const packages=[...byIdentity.values()].sort((a,b)=>compare(a.name+'@'+a.version,b.name+'@'+b.version));
 assert.ok(packages.length>0&&packages.length<=20000,'Invalid installed package inventory');
 assert.ok(packages.some(p=>p.name==='wrangler'&&p.version==='4.169.1'),'Wrangler missing from actual inventory');
 assert.ok(packages.some(p=>p.name==='ws'&&p.version==='8.23.0'),'Patched ws missing from actual inventory');
 assert.ok(!packages.some(p=>p.name==='ws'&&p.version==='8.21.0'),'Rejected ws version present');
 const licenses={};for(const p of packages){const k=p.declaredLicense??'(unreported)';licenses[k]=(Object.hasOwn(licenses,k)?licenses[k]:0)+1;}
 return {packages,summary:{installedUniquePackages:packages.length,declaredLicenses:licenses,missingDeclaredLicense:packages.filter(p=>p.declaredLicense===null).map(p=>p.name+'@'+p.version),missingRootNoticeFile:packages.filter(p=>!p.notices.some(n=>n.sha256)).map(p=>p.name+'@'+p.version),authorization:'REVIEW_ONLY'}};
}
