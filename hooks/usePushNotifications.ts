"use client";

import { useCallback, useEffect, useState } from "react";
import { getMessaging, getToken, isSupported } from "firebase/messaging";

const VAPID_KEY_FALLBACK =
  "BOg7GGV_t2HmcCMJA7CCBdl4BQOfwHgkhJdhd9HKbGiSwkTqqSPnIcHryd0_Qlgt2iQ8eifj31U1ffqlAhj4PFw";

function esDispositivoIOS() {
  if (typeof window === "undefined") return false;
  return /iPhone|iPad|iPod/i.test(window.navigator.userAgent);
}

function estaInstaladaComoPWA() {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

function claveStorageToken(empresaId: string) {
  return `ndi_push_token_${empresaId}`;
}

export function usePushNotifications(empresaId?: string) {
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [loading, setLoading] = useState(false);
  const [desvinculando, setDesvinculando] = useState(false);
  const [estaVinculado, setEstaVinculado] = useState(false);
  const [tokenActual, setTokenActual] = useState<string>("");

  const sincronizarEstadoVinculo = useCallback(async () => {
    if (typeof window === "undefined") return;

    if ("Notification" in window) {
      setPermission(Notification.permission);
    }

    if (!empresaId) {
      setEstaVinculado(false);
      setTokenActual("");
      return;
    }

    const tokenGuardado = window.localStorage.getItem(claveStorageToken(empresaId)) || "";
    if (tokenGuardado) {
      setTokenActual(tokenGuardado);
      setEstaVinculado(Notification.permission === "granted");
      return;
    }

    if (Notification.permission !== "granted") {
      setEstaVinculado(false);
      return;
    }

    try {
      const supported = await isSupported();
      if (!supported) return;

      const registration = await navigator.serviceWorker.getRegistration("/firebase-messaging-sw.js");
      if (!registration) return;

      const messaging = getMessaging();
      const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY || VAPID_KEY_FALLBACK;
      const token = await getToken(messaging, {
        vapidKey,
        serviceWorkerRegistration: registration,
      });

      if (token) {
        setTokenActual(token);
      }
    } catch {
      // Silencioso al verificar estado inicial
    }
  }, [empresaId]);

  useEffect(() => {
    void sincronizarEstadoVinculo();
  }, [sincronizarEstadoVinculo]);

  const suscribirNotificaciones = async () => {
    if (!empresaId) {
      alert("Error: Falta identificar la empresa.");
      return;
    }

    try {
      setLoading(true);

      const enIOS = esDispositivoIOS();
      const enPWA = estaInstaladaComoPWA();

      if (enIOS && !enPWA) {
        alert(
          "En iPhone, para recibir notificaciones en el celular tenés que abrir la página en Safari, tocar Compartir -> 'Agregar a inicio' y abrirla desde el ícono de tu pantalla principal."
        );
        return;
      }

      const supported = await isSupported();
      if (!supported) {
        alert(
          enIOS
            ? "En iPhone (iOS 16.4+), asegurate de tener la app abierta desde la pantalla de inicio para activar las notificaciones."
            : "Tu navegador no soporta notificaciones push."
        );
        return;
      }

      const resPermission = await Notification.requestPermission();
      setPermission(resPermission);

      if (resPermission !== "granted") {
        alert("Permiso denegado en el navegador.");
        return;
      }

      const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
      await navigator.serviceWorker.ready;
      if (registration.waiting) {
        registration.waiting.postMessage({ type: "SKIP_WAITING" });
      }
      await registration.update();

      const messaging = getMessaging();
      const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY || VAPID_KEY_FALLBACK;

      const currentToken = await getToken(messaging, {
        vapidKey,
        serviceWorkerRegistration: registration,
      });

      if (!currentToken) {
        alert("No se pudo generar el token del teléfono.");
        return;
      }

      const res = await fetch("/api/notificaciones/registrar-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ empresaId, token: currentToken }),
      });

      if (!res.ok) {
        throw new Error("El servidor no pudo guardar el dispositivo.");
      }

      window.localStorage.setItem(claveStorageToken(empresaId), currentToken);
      setTokenActual(currentToken);
      setEstaVinculado(true);

      alert("✅ ¡Teléfono vinculado correctamente a las alertas!");
    } catch (err) {
      console.error("Error al activar notificaciones:", err);
      const msg = err instanceof Error ? err.message : String(err);
      alert(`Error: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  const desvincularNotificaciones = async () => {
    if (!empresaId) return;

    try {
      setDesvinculando(true);

      const tokenABorrar =
        tokenActual || window.localStorage.getItem(claveStorageToken(empresaId)) || "";

      if (tokenABorrar) {
        const res = await fetch("/api/notificaciones/desvincular-token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ empresaId, token: tokenABorrar }),
        });

        if (!res.ok) {
          throw new Error("No se pudo quitar el dispositivo del servidor.");
        }
      }

      window.localStorage.removeItem(claveStorageToken(empresaId));
      setTokenActual("");
      setEstaVinculado(false);
    } catch (err) {
      console.error("Error al desvincular notificaciones:", err);
      const msg = err instanceof Error ? err.message : String(err);
      alert(`Error: ${msg}`);
    } finally {
      setDesvinculando(false);
    }
  };

  return {
    permission,
    loading,
    desvinculando,
    estaVinculado,
    suscribirNotificaciones,
    desvincularNotificaciones,
  };
}