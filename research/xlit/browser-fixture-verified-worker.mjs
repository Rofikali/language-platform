import {runModelLifecycleFixture} from './model-lifecycle-fixture.mjs';
import {runModelStoreFixture} from './model-store-fixture.mjs';
import {runBrowserSessionFixture} from './browser-session-fixture.mjs';
self.addEventListener('message',async()=>{try{self.postMessage({ok:true,stats:{...await runBrowserSessionFixture(),storage:await runModelStoreFixture(),lifecycle:await runModelLifecycleFixture()}});}catch{self.postMessage({ok:false});}},{once:true});
