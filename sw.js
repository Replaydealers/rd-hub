// Service Worker - kein Caching, immer frisch vom Server
// Version: rd-hub-v98 (RD Hub v2.19.0)
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k))))
  );
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  e.respondWith(fetch(e.request));
});

// Schnäppchen-Alarm: Push anzeigen (iOS verlangt zu jedem Push eine sichtbare Nachricht)
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (err) { /* leere Nachricht: Standardtext */ }
  e.waitUntil(self.registration.showNotification(d.title || 'Schnäppchen-Alarm', {
    body: d.body || '', icon: 'icon.png', tag: d.tag || undefined, data: { url: d.url || '' }
  }));
});

// Einzeltreffer öffnen das eBay-Angebot, alles andere die Alarm-Seite im Hub
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = e.notification.data && e.notification.data.url;
  const openHub = async () => {
    const [win] = await self.clients.matchAll({ type: 'window' });
    if (win) { await win.focus(); win.postMessage('alarm'); }
    else await self.clients.openWindow('./#alarm');
  };
  const isEbay = /^https:\/\/www\.ebay\.[a-z.]+\//.test(url || '');
  e.waitUntil(isEbay ? self.clients.openWindow(url).catch(openHub) : openHub());
});
