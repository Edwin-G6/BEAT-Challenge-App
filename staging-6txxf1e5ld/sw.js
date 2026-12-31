/* BED service worker: eerst het netwerk (altijd de nieuwste versie), de opgeslagen kopie alleen als er geen verbinding is.
   Raakt geen verzoeken naar andere sites aan (Supabase, Plausible, lettertypen, enz.). */
const CACHE="bed-v1";
self.addEventListener("install",e=>{self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==location.origin||u.searchParams.has("vc"))return; /* ?vc = versiecontrole: nooit uit de opgeslagen kopie */
  /* Pagina's altijd bij de server navragen; anders mag de browser ze een tijd uit zijn eigen cache halen */
  const pg=r.mode==="navigate"||/(\/|\.html)$/.test(u.pathname);
  e.respondWith(fetch(r,pg?{cache:"no-cache"}:undefined).then(res=>{if(res&&res.ok&&res.type==="basic"){const c=res.clone();caches.open(CACHE).then(ca=>ca.put(r,c)).catch(()=>{})}return res}).catch(()=>caches.match(r).then(m=>m||(r.mode==="navigate"?caches.match("index.html"):undefined)||Response.error())));
});
