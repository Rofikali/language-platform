// Local path separation and explicit quota admission, not OS sandboxing.
import {lstat,realpath} from 'node:fs/promises';
import {isAbsolute,normalize,relative,sep} from 'node:path';
import {PORTFOLIO,planPortfolio} from './portfolio-planning.mjs';
const exact=(o,k)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x));
const within=(a,b)=>{const r=relative(a,b);return r===''||(!isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+sep));};
const hold=reason=>({action:'hold',reason});
export async function inspectPortfolioResources(registry,observations,workspaces,policy){
 if(!exact(policy,['quota','additionalSpendPaise','maxMillis','maxOutputBytes','maxAttempts'])||!['available','exhausted','unknown'].includes(policy.quota)||policy.additionalSpendPaise!==0||!Number.isSafeInteger(policy.maxMillis)||policy.maxMillis<1||policy.maxMillis>900000||!Number.isSafeInteger(policy.maxOutputBytes)||policy.maxOutputBytes<1||policy.maxOutputBytes>1048576||!Number.isSafeInteger(policy.maxAttempts)||policy.maxAttempts<1||policy.maxAttempts>3)return hold('resource-policy-refused');
 if(policy.quota!=='available')return hold(policy.quota==='exhausted'?'quota-exhausted-checkpoint':'quota-unknown-checkpoint');
 const plan=planPortfolio(registry,observations);
 if(!plan.next)return hold('portfolio-not-eligible');
 try{
  if(process.platform!=='linux'||!Array.isArray(workspaces)||workspaces.length!==PORTFOLIO.length)return hold('workspace-refused');
  const seen=new Set(),dirs=[];
  for(const w of workspaces){
   if(!exact(w,['repo','directory'])||!PORTFOLIO.some(p=>p.repo===w.repo)||seen.has(w.repo)||typeof w.directory!=='string'||w.directory.length>4096||!isAbsolute(w.directory)||normalize(w.directory)!==w.directory||w.directory==='/'||await realpath(w.directory)!==w.directory)return hold('workspace-refused');
   const st=await lstat(w.directory,{bigint:true});
   if(!st.isDirectory()||st.uid!==BigInt(process.getuid())||(st.mode&0o777n)!==0o700n||dirs.some(d=>within(d.path,w.directory)||within(w.directory,d.path)||(d.dev===st.dev&&d.ino===st.ino)))return hold('workspace-overlap-or-permission');
   seen.add(w.repo);dirs.push({path:w.directory,dev:st.dev,ino:st.ino});
  }
  return {action:'review-resource-plan',reason:'path-separation-and-reported-quota-only',repository:plan.next,limits:{maxMillis:policy.maxMillis,maxOutputBytes:policy.maxOutputBytes,maxAttempts:policy.maxAttempts,additionalSpendPaise:0},automaticDispatch:false};
 }catch{return hold('workspace-unavailable');}
}
