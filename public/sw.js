import {CACHE_NAME,SHELL,cachePath,ownedOldCache,readCachedShell} from './offline-policy.js';
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE_NAME);try{await cache.addAll(SHELL.map(path=>new Request(path,{cache:'reload',credentials:'omit'})));}catch(e){await caches.delete(CACHE_NAME);throw e;}})());});
// Do not force activation while older tabs are open.
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const name of await caches.keys())if(ownedOldCache(name))await caches.delete(name);await self.clients.claim();})());});
self.addEventListener('fetch',event=>{const path=cachePath(event.request.url,event.request.method,self.location.origin);if(path===null)return;event.respondWith(readCachedShell(path));});
