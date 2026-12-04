"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { getMessaging, getToken, isSupported } from "firebase/messaging";

import { app, auth } from "@/lib/firebase";

const VAPID_KEY_FALLBACK =
  "BOg7GGV_t2HmcCMJA7CCBdl4BQOfwHgkhJdhd9HKbGiSwkTqqSPnIcHryd0_Qlgt2iQ8eifj31U1ffqlAhj4PFw";

const RUTA_SW = "/firebase-messaging-sw.js";

function esDispositivoIOS() {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  // iPadOS se presenta como Mac: lo detectamos por la pantalla táctil
  return /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
}

function estaInstaladaComoPWA() {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

function hayNotificaciones() {
  return typeof window !== "undefined" && "Notification" in window && "serviceWorker" in navigator;
}

function claveStorageToken(empresaId: string) {
  return `ndi_push_token_${empresaId}`;
}

function leerTokenGuardado(empresaId: string) {
  try {
    return window.localStorage.getItem(claveStorageToken(empresaId)) || "";
  } catch {
    return "";
  }
}

function guardarToken(empresaId: string, token: string) {
  try {
    if (token) window.localStorage.setItem(claveStorageToken(empresaId), token);
    else window.localStorage.removeItem(claveStorageToken(empresaId));
  } catch {
    // Modo privado: sin localStorage, seguimos igual
  }
}

/** Registra el service worker y espera a que quede activo */
async function obtenerRegistroSW() {
  const registro =
    (await navigator.serviceWorker.getRegistration(RUTA_SW)) ||
    (await navigator.serviceWorker.register(RUTA_SW, { scope: "/" }));

  await registro.update().catch(() => undefined);

  if (registro.active) return registro;

  // Esperamos a que el SW recién instalado se active (iOS a veces tarda)
  const enEspera = registro.installing || registro.waiting;
  if (enEspera) {
    await new Promise<void>((resolve) => {
      const timeout = setTimeout(resolve, 8000);
      enEspera.addEventListener("statechange", () => {
        if (enEspera.state === "activated") {
          clearTimeout(timeout);
          resolve();
        }
      });
    });
  }

  return registro;
}

async function obtenerTokenFCM() {
  const registro = await obtenerRegistroSW();
  const messaging = getMessaging(app);
  const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY || VAPID_KEY_FALLBACK;

  return getToken(messaging, { vapidKey, serviceWorkerRegistration: registro });
}

async function llamarApi(ruta: string, usuario: User, body: Record<string, string>) {
  const idToken = await usuario.getIdToken();
  const res = await fetch(ruta, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || "El servidor no respondió correctamente.");
  }
}

export function usePushNotifications(empresaId?: string) {
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [loading, setLoading] = useState(false);
  const [desvinculando, setDesvinculando] = useState(false);
  const [estaVinculado, setEstaVinculado] = useState(false);
  const [tokenActual, setTokenActual] = useState<string>("");
  const [usuario, setUsuario] = useState<User | null>(null);
  const sincronizandoRef = useRef(false);

  useEffect(() => {
    return onAuthStateChanged(auth, setUsuario);
  }, []);

  /*
   * Cada vez que se abre la app (o vuelve a primer plano) con permiso concedido,
   * pedimos el token actual a Firebase y, si cambió, lo actualizamos en el servidor.
   * Así el iPhone nunca queda con un token viejo que ya no recibe nada.
   */
  const sincronizarEstadoVinculo = useCallback(async () => {
    if (!hayNotificaciones()) return;

    setPermission(Notification.permission);

    if (!empresaId || !usuario) {
      setEstaVinculado(false);
      return;
    }

    const tokenGuardado = leerTokenGuardado(empresaId);

    if (Notification.permission !== "granted" || !tokenGuardado) {
      setEstaVinculado(false);
      setTokenActual("");
      return;
    }

    if (sincronizandoRef.current) return;
    sincronizandoRef.current = true;

    try {
      if (!(await isSupported())) return;

      const token = await obtenerTokenFCM();
      if (!token) return;

      if (token !== tokenGuardado) {
        await llamarApi("/api/notificaciones/registrar-token", usuario, {
          empresaId,
          token,
          tokenAnterior: tokenGuardado,
        });
        guardarToken(empresaId, token);
      }

      setTokenActual(token);
      setEstaVinculado(true);
    } catch (err) {
      console.warn("No se pudo verificar el vínculo de notificaciones:", err);
      // Mostramos lo último conocido para no confundir al usuario
      setTokenActual(tokenGuardado);
      setEstaVinculado(true);
    } finally {
      sincronizandoRef.current = false;
    }
  }, [empresaId, usuario]);

  useEffect(() => {
    void sincronizarEstadoVinculo();

    const alVolver = () => {
      if (document.visibilityState === "visible") void sincronizarEstadoVinculo();
    };
    document.addEventListener("visibilitychange", alVolver);
    return () => document.removeEventListener("visibilitychange", alVolver);
  }, [sincronizarEstadoVinculo]);

  const suscribirNotificaciones = async () => {
    if (!empresaId) {
      alert("Error: Falta identificar la empresa.");
      return;
    }

    const enIOS = esDispositivoIOS();
    const enPWA = estaInstaladaComoPWA();

    // En iPhone, el push solo existe dentro de la app instalada en el inicio
    if (enIOS && !enPWA) {
      alert(
        `Para recibir alertas en el iPhone:\n\n1. Abrí ${window.location.host}/empresas en Safari.\n2. Tocá Compartir → \"Agregar a inicio\".\n3. Abrí NDI AI desde el ícono de la pantalla de inicio.\n4. Iniciá sesión y tocá \"Vincular este celular\" de nuevo.`
      );
      return;
    }

    if (!hayNotificaciones()) {
      alert(
        enIOS
          ? "Tu iPhone necesita iOS 16.4 o más nuevo para recibir alertas. Revisalo en Ajustes → General → Información."
          : "Este navegador no soporta notificaciones push."
      );
      return;
    }

    if (!usuario) {
      alert("Iniciá sesión de nuevo para vincular este dispositivo.");
      return;
    }

    try {
      setLoading(true);

      // IMPORTANTE: en iOS el permiso se pide PRIMERO, directo desde el toque
      // del botón y sin ningún await antes. Si no, Safari ignora el pedido.
      const resPermission =
        Notification.permission === "granted"
          ? "granted"
          : await Notification.requestPermission();
      setPermission(resPermission);

      if (resPermission !== "granted") {
        alert(
          enIOS
            ? "Las notificaciones están bloqueadas. Activálas en Ajustes → Notificaciones → NDI AI y volvé a intentar."
            : "Permiso de notificaciones denegado en el navegador."
        );
        return;
      }

      if (!(await isSupported())) {
        alert("Este dispositivo no soporta notificaciones push de Firebase.");
        return;
      }

      const tokenAnterior = leerTokenGuardado(empresaId);
      const token = await obtenerTokenFCM();

      if (!token) {
        alert("No se pudo generar el token del dispositivo. Probá cerrar y abrir la app.");
        return;
      }

      await llamarApi("/api/notificaciones/registrar-token", usuario, {
        empresaId,
        token,
        tokenAnterior,
      });

      guardarToken(empresaId, token);
      setTokenActual(token);
      setEstaVinculado(true);

      alert("✅ ¡Dispositivo vinculado! Vas a recibir una alerta con cada reserva.");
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

      const tokenABorrar = tokenActual || leerTokenGuardado(empresaId);

      if (tokenABorrar && usuario) {
        await llamarApi("/api/notificaciones/desvincular-token", usuario, {
          empresaId,
          token: tokenABorrar,
        });
      }

      // No usamos deleteToken(): el token es único por dispositivo y podría
      // estar vinculado a otra empresa del mismo usuario.

      guardarToken(empresaId, "");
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

  /** Manda una notificación de prueba a todos los dispositivos vinculados de la empresa */
  const enviarPrueba = async () => {
    if (!empresaId || !usuario) return;
    try {
      await llamarApi("/api/notificaciones/enviar", usuario, {
        empresaId,
        titulo: "🔔 Prueba de alertas",
        descripcion: "Si ves esto, las alertas de este dispositivo funcionan.",
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      alert(`Error: ${msg}`);
    }
  };

  return {
    permission,
    loading,
    desvinculando,
    estaVinculado,
    suscribirNotificaciones,
    desvincularNotificaciones,
    enviarPrueba,
  };
}
