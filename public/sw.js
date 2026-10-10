// Service Worker for ClawTask Push Notifications & Offline Support
const CACHE_NAME = 'clawtask-v2';
const STATIC_ASSETS = ['/', '/index.html'];

// Install
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

// Activate
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch (network first, fallback to cache)
self.addEventListener('fetch', (event) => {
  if (event.request.url.includes('/api/')) return; // skip API calls
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

// Push Notification received
self.addEventListener('push', (event) => {
  if (!event.data) return;

  let data;
  try {
    data = event.data.json();
  } catch {
    data = { title: 'ClawTask', body: event.data.text() };
  }

  const options = {
    body: data.body || 'Kamu punya tugas yang perlu diselesaikan!',
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag: data.tag || 'clawtask-notif',
    renotify: true,
    requireInteraction: data.requireInteraction || false,
    data: {
      url: data.url || '/',
      todoId: data.todoId || null
    },
    actions: [
      { action: 'open', title: '📋 Lihat Tugas' },
      { action: 'done', title: '✅ Tandai Selesai' }
    ],
    vibrate: [200, 100, 200]
  };

  event.waitUntil(
    self.registration.showNotification(data.title || '⏰ ClawTask Reminder', options)
  );
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const action = event.action;
  const todoId = event.notification.data?.todoId;
  const appUrl = event.notification.data?.url || '/';

  if (action === 'done' && todoId) {
    // Mark as done without opening app
    event.waitUntil(
      fetch(`/api/todos/${todoId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: true })
      })
    );
    return;
  }

  // Open or focus app window
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          return;
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(appUrl);
      }
    })
  );
});
