// Shows the notifications that the hourly job sends (notify.py in spotify-genres-mix), also with the app closed.
// It keeps no copies of anything: the app itself always comes from the network as before.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let n = {}; try { n = e.data.json().notification || {}; } catch {}
  e.waitUntil(self.registration.showNotification(n.title || 'Song Comments', { body: n.body || '', tag: n.tag, icon: 'icon-192.png' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  if (!/iPhone|iPad|Android/.test(self.navigator.userAgent)) return; // on the Mac the app isn't in the browser
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => l[0] ? l[0].focus() : self.clients.openWindow('./')));
});
