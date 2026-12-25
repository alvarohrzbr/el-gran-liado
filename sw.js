const NAME = 'liado-af1c0d4c';
const FILES = ['./', 'juego-af1c0d4c.bin', 'app.webmanifest', 'icono.png'];
const SLOW_MS = 4000;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(NAME).then((box) => box.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(
        names.filter((name) => name.startsWith('liado-') && name !== NAME).map((name) => caches.delete(name)),
      ))
      .then(() => self.clients.claim()),
  );
});

const fresh = async (request) => {
  const saved = await caches.match('./');
  const asked = fetch(request);
  if (!saved) return asked;
  asked.catch(() => {});
  const late = new Promise((resolve) => setTimeout(() => resolve(saved), SLOW_MS));
  try {
    const answer = await Promise.race([asked, late]);
    return answer.ok ? answer : saved;
  } catch {
    return saved;
  }
};

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(
    request.mode === 'navigate'
      ? fresh(request)
      : caches.match(request).then((saved) => saved ?? fetch(request)),
  );
});
