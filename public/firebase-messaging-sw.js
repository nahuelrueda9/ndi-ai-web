importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyA7TgjwLdv4c04FEyNQYkUWv0jCyXgRBhk",
  authDomain: "ndi-ai.firebasestorage.app",
  projectId: "ndi-ai",
  storageBucket: "ndi-ai.firebasestorage.app",
  messagingSenderId: "773170874872",
  appId: "1:773170874872:web:f186b19725ad31ad0cee0d",
});

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  // Si el payload ya trae `notification`, el navegador la muestra automáticamente.
  // Solo mostramos manualmente si viniera únicamente en `data` sin `payload.notification`.
  if (payload.notification) {
    return;
  }

  const titulo = payload.data?.title || "NDI AI";
  const opciones = {
    body: payload.data?.body || "Nueva actividad en tu negocio.",
    vibrate: [300, 100, 300, 100, 300],
    requireInteraction: true,
    tag: payload.data?.turnoId ? `turno-${payload.data.turnoId}` : "ndi-notificacion",
    data: {
      url: payload.data?.url || payload.fcmOptions?.link || "/empresas",
    },
  };

  return self.registration.showNotification(titulo, opciones);
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const urlToOpen = event.notification.data?.url || "/";

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if ("focus" in client) {
          if (!client.url.includes(urlToOpen) && "navigate" in client) {
            client.navigate(urlToOpen);
          }
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(urlToOpen);
      }
    }),
  );
});