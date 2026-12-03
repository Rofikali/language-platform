// Explicit local invocation; dry run by default, no agent launch.
import {createGithubEvidenceTransport} from './github-proof-read.mjs';
import {processGithubEvent} from './process-github-event.mjs';
try{
 const args=process.argv.slice(2);
 if(![3,5].includes(args.length)||!args.slice(0,3).every(x=>/^[1-9]\d*$/.test(x))||(args.length===5&&(args[3]!=='--reserve'||!args[4])))throw Error('invalid-arguments');
 const [prNumber,runId,attempt]=args.slice(0,3).map(Number);
 if(![prNumber,runId,attempt].every(Number.isSafeInteger))throw Error('invalid-identifiers');
 const transport=createGithubEvidenceTransport(process.env.GH_TOKEN??process.env.GITHUB_TOKEN);
 const result=await processGithubEvent(transport,{prNumber,runId,attempt},{journalDirectory:args.length===5?args[4]:undefined});
 console.log(JSON.stringify(result));
}catch{
 // Never expose signed URLs, credentials, raw logs or network exception text.
 console.error('Event processing refused; reconcile credentials, source and local state.');
 process.exitCode=1;
}
