'use strict';
// Replaced at build time with a digest of the complete distributable.
const CACHE='skakion-v1.0.0-rc.1-__BUILD_HASH__';
const CORE=['index.html','academy.html','puzzles.html','progress.html','theme.css','logo.svg','icon.svg','icon-192.png','icon-512.png','manifest.webmanifest','appearance.js','accessibility.js','pwa.js','i18n-en.js','i18n-lessons.js','chess-rules.js','progress-store.js','stockfish-client.js','academy.js','lessons.js','puzzles.js','puzzles-data.js','puzzle-core.js','progress.js','engine/stockfish-19-lite-single.js','engine/stockfish-19-lite-single.wasm','THIRD_PARTY.md','engine/Copying.txt','engine/stockfish.js-v19.0.1-source.tar.gz'];
const base=new URL(self.registration.scope);
const allowed=new Set(CORE.map(p=>new URL(p,base).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{await cache.addAll(CORE.map(p=>new Request(new URL(p,base),{cache:'reload'})));}
 catch(err){await caches.delete(CACHE);throw err;}
 // Do not skip waiting automatically: old tabs keep the coherent old build.
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('skakion-v')&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);if(url.origin!==base.origin||!url.pathname.startsWith(base.pathname))return;
 let canonical=new URL(url.pathname,base.origin);
 if(canonical.href===base.href)canonical=new URL('index.html',base);
 if(!allowed.has(canonical.href))return;
 // Query parameters are application filters, not distinct asset versions.
 e.respondWith((async()=>{const cache=await caches.open(CACHE),hit=await cache.match(canonical.href);return hit||fetch(e.request);})());
});
