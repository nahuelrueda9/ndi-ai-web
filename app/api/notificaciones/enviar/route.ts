import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";
import { adminDb } from "@/lib/firebaseAdmin";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      empresaId,
      titulo,
      descripcion,
      mensaje,
      url,
      turnoId,
      servicioId,
      fecha,
      hora,
      email,
      telefono,
    } = body;

    const idReal = empresaId || "GDZmf3NX15fIDLfEidZl";
    const textoFinal = descripcion || mensaje || "Nueva reserva registrada";
    const tituloFinal = titulo || "💈 ¡Nueva reserva (Pago en local)!";
    const urlFinal = url || `/empresas/${idReal}/agenda`;

    console.log(`[Notificacion API] Procesando para empresa=${idReal}`);

    // 1. GUARDADO DIRECTO EN FIRESTORE (Para la campanita del Header.tsx)
    try {
      const notifRef = adminDb
        .collection("companies")
        .doc(idReal)
        .collection("notifications")
        .doc();

      await notifRef.set({
        empresaId: idReal,
        tipo: "sistema",
        titulo: tituloFinal,
        descripcion: textoFinal,
        url: urlFinal,
        leida: false,
        createdAt: FieldValue.serverTimestamp(),
        metadata: {
          origen: "pagina_publica",
          metodoPago: "local",
          turnoId: turnoId || "",
          servicioId: servicioId || "",
          fecha: fecha || "",
          hora: hora || "",
          email: email || "",
          telefono: telefono || "",
        },
      });

      console.log(`[Notificacion API] Documento escrito con éxito con ID: ${notifRef.id}`);
    } catch (errDb) {
      console.error("[Notificacion API] Error escribiendo en Firestore:", errDb);
    }

    // 2. DISPARO DE NOTIFICACIÓN PUSH (FCM)
    try {
      const empresaDoc = await adminDb.collection("companies").doc(idReal).get();
      const rawTokens = empresaDoc.data()?.fcmTokens;
      const tokens: string[] = Array.isArray(rawTokens)
        ? rawTokens.filter((t): t is string => typeof t === "string" && t.trim().length > 0)
        : [];

      if (tokens.length > 0) {
        const messaging = getMessaging();
        const response = await messaging.sendEachForMulticast({
          tokens,
          notification: {
            title: tituloFinal,
            body: textoFinal,
          },
          webpush: {
            headers: { Urgency: "high" },
            notification: {
              title: tituloFinal,
              body: textoFinal,
              vibrate: [200, 100, 200, 100, 200],
              requireInteraction: true,
              tag: `turno-${turnoId || Date.now()}`,
            },
            fcmOptions: { link: urlFinal },
          },
          data: { url: urlFinal, turnoId: turnoId || "" },
        });

        // Limpieza de tokens viejos/inválidos
        const invalidos: string[] = [];
        response.responses.forEach((res, idx) => {
          if (!res.success && res.error) {
            const code = res.error.code;
            if (
              code === "messaging/registration-token-not-registered" ||
              code === "messaging/invalid-registration-token"
            ) {
              invalidos.push(tokens[idx]);
            }
          }
        });

        if (invalidos.length > 0) {
          await adminDb.collection("companies").doc(idReal).update({
            fcmTokens: FieldValue.arrayRemove(...invalidos),
          });
        }

        console.log(
          `[Notificacion API] Push resultado: ${response.successCount} enviadas, ${response.failureCount} fallidas.`
        );
      } else {
        console.log(`[Notificacion API] Sin tokens FCM registrados en la empresa ${idReal}`);
      }
    } catch (errPush) {
      console.error("[Notificacion API] Error enviando Push:", errPush);
    }

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    console.error("[Notificacion API] Error inesperado:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}