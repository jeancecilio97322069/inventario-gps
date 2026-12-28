/* Faz o inventário abrir sem internet. Deixe na mesma pasta do index.html. */
const C='inventario-seriais-gps',R=self.registration.scope,CFG=R+'config.js';
const chave=u=>{u=u.split(/[?#]/)[0];return u===R||u===R+'index.html'?R:u===CFG?CFG:'';};
self.addEventListener('install',e=>{self.skipWaiting();
  e.waitUntil(caches.open(C).then(c=>Promise.all([R,CFG].map(k=>fetch(k,{cache:'no-cache'}).then(r=>r.ok&&c.put(k,r)).catch(()=>{})))));});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const k=e.request.method==='GET'&&chave(e.request.url);if(!k)return;
  const c=caches.open(C),guardado=c.then(x=>x.match(k));
  const rede=(async()=>{const r=await fetch(k,{cache:'no-cache'});
    if(r.ok){const velho=await guardado,et=r.headers.get('etag');await (await c).put(k,r.clone());
      if(velho&&et&&velho.headers.get('etag')!==et)for(const w of await self.clients.matchAll())w.postMessage('versaoNova');}
    return r;})();
  e.waitUntil(rede.catch(()=>{}));
  e.respondWith(guardado.then(g=>g||rede)); // abre na hora; a versão nova vale na próxima abertura
});
