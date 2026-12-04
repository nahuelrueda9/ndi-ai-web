import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebaseAdmin";
import { verificarAccesoEmpresa } from "@/lib/notifications/verificarAccesoEmpresa";

export const runtime = "nodejs";

/*
 * Guarda el token FCM de este dispositivo en companies/{empresaId}.fcmTokens.
 * Si el dispositivo tenía un token anterior distinto (iOS a veces lo renueva),
 * se reemplaza para no mandar pushes a un token muerto.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const empresaId = typeof body?.empresaId === "string" ? body.empresaId.trim() : "";
    const token = typeof body?.token === "string" ? body.token.trim() : "";
    const tokenAnterior =
      typeof body?.tokenAnterior === "string" ? body.tokenAnterior.trim() : "";

    if (!empresaId || !token) {
      return NextResponse.json({ error: "Faltan datos" }, { status: 400 });
    }

    const acceso = await verificarAccesoEmpresa(req, empresaId);
    if (!acceso.ok) {
      return NextResponse.json({ error: acceso.error }, { status: acceso.status });
    }

    const empresaRef = adminDb.collection("companies").doc(empresaId);

    if (tokenAnterior && tokenAnterior !== token) {
      await empresaRef.update({ fcmTokens: FieldValue.arrayRemove(tokenAnterior) });
    }

    await empresaRef.update({ fcmTokens: FieldValue.arrayUnion(token) });

    console.log(`[Registrar Token] empresa=${empresaId} uid=${acceso.uid}`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error guardando fcmToken:", error);
    return NextResponse.json({ error: "Error al registrar dispositivo" }, { status: 500 });
  }
}
