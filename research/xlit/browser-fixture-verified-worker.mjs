import {runBrowserSessionFixture} from './browser-session-fixture.mjs';
self.addEventListener('message',async()=>{try{self.postMessage({ok:true,stats:await runBrowserSessionFixture()});}catch{self.postMessage({ok:false});}},{once:true});
