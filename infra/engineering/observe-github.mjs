// Explicit local invocation only. No credential creation or background listener.
import {collectGithubObservation} from './github-intake.mjs';
import {createGithubReader} from './github-read.mjs';
try{
 const args=process.argv.slice(2);
 if(args.length!==3||!args.every(x=>/^[1-9]\d*$/.test(x)))throw Error('invalid-arguments');
 const [prNumber,runId,attempt]=args.map(Number);
 const read=createGithubReader(process.env.GH_TOKEN??process.env.GITHUB_TOKEN);
 const result=await collectGithubObservation(read,{prNumber,runId,attempt});
 console.log(JSON.stringify(result));
}catch{
 console.error('GitHub observation refused; verify credentials, access and current state.');
 process.exitCode=1;
}
