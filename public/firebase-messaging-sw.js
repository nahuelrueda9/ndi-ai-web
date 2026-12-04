importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyA7TgjwLdv4c04FEyNQYkUWv0jCyXgRBhk",
  authDomain: "ndi-ai.firebaseapp.com",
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

/*
 * iOS exige que CADA push muestre una notificación visible.
 * Si un push llega sin mostrar nada, Safari puede cancelar la suscripción.
 *
 * - Si el payload trae `notification`, el SDK de Firebase la muestra solo.
 * - Si viene únicamente con `data`, la mostramos nosotros.
 */
messaging.onBackgroundMessage((payload) => {
  if (payload.notification) {
    return;
  }

  const titulo = payload.data?.title || "NDI AI";
  const opciones = {
    body: payload.data?.body || "Nueva actividad en tu negocio.",
    icon: "/icons/ndi-192.png",
    badge: "/icons/ndi-192.png",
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
  const urlToOpen =
    event.notification.data?.url ||
    event.notification.data?.FCM_MSG?.data?.url ||
    "/empresas";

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
