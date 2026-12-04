// Explicit local invocation; dry run by default, no agent launch.
import {runEventCli} from './event-cli-result.mjs';
const {exitCode,result}=await runEventCli(process.argv.slice(2),process.env.GH_TOKEN??process.env.GITHUB_TOKEN);
console.log(JSON.stringify(result));
process.exitCode=exitCode;
