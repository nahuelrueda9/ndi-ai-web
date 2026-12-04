import { FieldValue } from "firebase-admin/firestore";

import { adminDb, adminMessaging } from "@/lib/firebaseAdmin";

/*
 * Envío único de notificaciones push (FCM / Web Push) para NDI AI.
 *
 * Lo usan:
 * - app/api/public/appointments  (reserva con pago en el local)
 * - app/api/webhooks/mercadopago (reserva pagada)
 * - app/api/notificaciones/enviar (envío manual desde el panel)
 *
 * Los tokens se guardan en companies/{empresaId}.fcmTokens (un token por dispositivo).
 */

const URL_BASE_APP = (process.env.NEXT_PUBLIC_APP_URL || "https://ndiweb.com").replace(/\/$/, "");

export type EnviarPushParams = {
  empresaId: string;
  titulo: string;
  cuerpo: string;
  /** Ruta del panel a abrir al tocar la notificación, por ejemplo /empresas/ID/agenda */
  url?: string;
  /** Agrupa notificaciones: una nueva con el mismo tag reemplaza a la anterior */
  tag?: string;
  /** Datos extra (todos deben ser texto) */
  data?: Record<string, string>;
};

export type ResultadoPush = {
  enviadas: number;
  fallidas: number;
  tokensEliminados: number;
};

function urlAbsoluta(ruta: string) {
  if (/^https:\/\//i.test(ruta)) return ruta;
  return `${URL_BASE_APP}${ruta.startsWith("/") ? ruta : `/${ruta}`}`;
}

export async function enviarPushEmpresa({
  empresaId,
  titulo,
  cuerpo,
  url,
  tag,
  data,
}: EnviarPushParams): Promise<ResultadoPush> {
  const empresaRef = adminDb.collection("companies").doc(empresaId);
  const empresaSnap = await empresaRef.get();
  const rawTokens = empresaSnap.data()?.fcmTokens;

  const tokens: string[] = Array.from(
    new Set(
      Array.isArray(rawTokens)
        ? rawTokens.filter(
            (t): t is string => typeof t === "string" && t.trim().length > 0
          )
        : []
    )
  );

  if (tokens.length === 0) {
    console.log(`[Push] Sin fcmTokens registrados para ${empresaId}.`);
    return { enviadas: 0, fallidas: 0, tokensEliminados: 0 };
  }

  const rutaDestino = url || `/empresas/${empresaId}`;
  const linkDestino = urlAbsoluta(rutaDestino);
  const tagFinal = tag || `ndi-${Date.now()}`;

  const response = await adminMessaging.sendEachForMulticast({
    tokens,
    // `notification` hace que Firebase muestre la alerta sola en el service worker.
    // En iOS es obligatorio que cada push muestre una notificación visible.
    notification: {
      title: titulo,
      body: cuerpo,
    },
    webpush: {
      headers: {
        // Entrega inmediata aunque el iPhone esté bloqueado o en ahorro de batería
        Urgency: "high",
        TTL: String(60 * 60 * 24),
      },
      notification: {
        title: titulo,
        body: cuerpo,
        icon: urlAbsoluta("/icons/ndi-192.png"),
        badge: urlAbsoluta("/icons/ndi-192.png"),
        tag: tagFinal,
        requireInteraction: true,
        vibrate: [200, 100, 200, 100, 200],
      },
      // FCM pide un link HTTPS absoluto
      fcmOptions: { link: linkDestino },
    },
    data: {
      ...(data || {}),
      title: titulo,
      body: cuerpo,
      url: rutaDestino,
    },
  });

  const invalidos: string[] = [];

  response.responses.forEach((res, idx) => {
    if (res.success || !res.error) return;

    console.error(`[Push] Error token[${idx}] (${empresaId}):`, res.error.code, res.error.message);

    const code = res.error.code;
    if (
      code === "messaging/registration-token-not-registered" ||
      code === "messaging/invalid-registration-token"
    ) {
      invalidos.push(tokens[idx]);
    }
  });

  if (invalidos.length > 0) {
    await empresaRef.update({
      fcmTokens: FieldValue.arrayRemove(...invalidos),
    });
  }

  console.log(
    `[Push] ${empresaId}: ${response.successCount} enviadas, ${response.failureCount} fallidas, ${invalidos.length} tokens eliminados.`
  );

  return {
    enviadas: response.successCount,
    fallidas: response.failureCount,
    tokensEliminados: invalidos.length,
  };
}
