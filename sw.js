'use strict';
const CACHE='word-quest-pwa-v1';
const ASSETS=['./','./index.html','./engine.js','./game.js','./words.js','./install.js','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./dictionary-license.txt'];
const URLS=new Set(ASSETS.map(s=>new URL(s,self.location.href).href));
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
   const cache=await caches.open(CACHE);
   await cache.addAll(ASSETS.map(s=>new Request(s,{cache:'reload',credentials:'same-origin'})));
   const index=await cache.match('./index.html');
   if(!index||!(await index.text()).includes('id="board"'))throw Error('Game assets unavailable');
   await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
   for(const name of await caches.keys())if(name.startsWith('word-quest-pwa-')&&name!==CACHE)await caches.delete(name);
   await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 if(req.mode==='navigate'){
   event.respondWith((async()=>{
     const cache=await caches.open(CACHE);
     return (await cache.match('./index.html')) || fetch(req);
   })());
 }else if(URLS.has(url.href)){
   event.respondWith((async()=>{
     const cache=await caches.open(CACHE);
     return (await cache.match(req))||fetch(req);
   })());
 }
});
