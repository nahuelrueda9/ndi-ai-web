import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebaseAdmin";
import { verificarAccesoEmpresa } from "@/lib/notifications/verificarAccesoEmpresa";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const empresaId = typeof body?.empresaId === "string" ? body.empresaId.trim() : "";
    const token = typeof body?.token === "string" ? body.token.trim() : "";

    if (!empresaId || !token) {
      return NextResponse.json({ error: "Faltan datos" }, { status: 400 });
    }

    const acceso = await verificarAccesoEmpresa(req, empresaId);
    if (!acceso.ok) {
      return NextResponse.json({ error: acceso.error }, { status: acceso.status });
    }

    await adminDb.collection("companies").doc(empresaId).update({
      fcmTokens: FieldValue.arrayRemove(token),
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error eliminando fcmToken:", error);
    return NextResponse.json({ error: "Error al desvincular dispositivo" }, { status: 500 });
  }
}
