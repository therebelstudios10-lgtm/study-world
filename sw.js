// Study World CRM: always loads the newest version when online, falls back to the last copy when offline.
// Also shows task and reminder alarms sent from the server, even when the app is closed.
const CACHE='sw-crm-v3';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r,{ignoreSearch:true})))});
const VIB={task:[200,100,200],rem:[150,80,150,80,300],due:[500,200,500,200,500,200,900]};
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={title:'Study World',body:e.data?e.data.text():''}}
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    if(cs.some(c=>c.visibilityState==='visible'))return; // the open app rings by itself
    return self.registration.showNotification(d.title||'Study World',{body:d.body||'',tag:d.tag||'sw',renotify:true,icon:'icon-sw-192.png',badge:'icon-sw-192.png',vibrate:VIB[d.kind]||VIB.task,requireInteraction:d.kind==='due',silent:false,data:{url:'./#tasks'}})}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||'./#tasks';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c){try{c.navigate(url)}catch(x){}return c.focus()}}return self.clients.openWindow(url)}))});
