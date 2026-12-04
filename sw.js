// Minimal service worker so browsers offer "Install app" (home-screen icon).
// No caching: every request goes straight to the network, so site updates show immediately.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
