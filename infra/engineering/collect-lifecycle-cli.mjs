// Historical evidence only. Explicit invocation, no dispatch or merge authority.
import {runLifecycleCli} from './lifecycle-cli-result.mjs';
const {exitCode,result}=await runLifecycleCli(process.argv.slice(2),process.env.GH_TOKEN??process.env.GITHUB_TOKEN);
console.log(JSON.stringify(result));
process.exitCode=exitCode;
