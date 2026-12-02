// Real browser storage and synthetic ranked runtime, never real ONNX bytes.
import {fixtureBundle,fixtureRuntime} from './browser-session-fixture.mjs';
import {createSyntheticModelStore,MODEL_STORE_NAME} from './model-store.mjs';
import {openRankedSession} from './session-pair.mjs';
import {createModelLifecycle} from './model-lifecycle.mjs';
import {createLeaseFactory,createLeasedModelLifecycle,SYNTHETIC_SESSION_LOCK} from './model-lease.mjs';
export async function runModelLifecycleFixture(){
 const {files,plan}=await fixtureBundle(),store=createSyntheticModelStore({plan}),f=fixtureRuntime();
 const lifecycle=createLeasedModelLifecycle({lifecycle:createModelLifecycle({store,openSession:(bundle,{signal})=>openRankedSession(f.ort,bundle,{signal,width:1,maxSteps:3})}),acquire:createLeaseFactory({name:SYNTHETIC_SESSION_LOCK})});
 await lifecycle.install(files);await lifecycle.open();
 for(let i=0;i<2;i++)if((await lifecycle.predict('moi')).candidates[0].text!=='মই')throw new Error('Synthetic lifecycle prediction failed');
 await lifecycle.remove();
 if(lifecycle.state()!=='cold'||await store.restore()!==null)throw new Error('Model lifecycle removal failed');
 const stats=f.stats();if(stats.creates!==2||stats.words!==2||stats.releases!==2||stats.live!==0)throw new Error('Model lifecycle resource mismatch');
 if((await indexedDB.databases()).some(db=>db.name===MODEL_STORE_NAME))throw new Error('Actual model namespace created');
 return {...stats,removed:true,actualNamespaceUntouched:true};
}
