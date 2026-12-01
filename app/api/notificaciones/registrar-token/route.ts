import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebaseAdmin";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const empresaId = typeof body?.empresaId === "string" ? body.empresaId.trim() : "";
    const token = typeof body?.token === "string" ? body.token.trim() : "";

    if (!empresaId || !token) {
      return NextResponse.json({ error: "Faltan datos" }, { status: 400 });
    }

    await adminDb
      .collection("companies")
      .doc(empresaId)
      .set(
        {
          fcmTokens: FieldValue.arrayUnion(token),
        },
        { merge: true }
      );

    console.log(`[Registrar Token] Guardado en empresa=${empresaId}`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error guardando fcmToken:", error);
    return NextResponse.json({ error: "Error al registrar dispositivo" }, { status: 500 });
  }
}