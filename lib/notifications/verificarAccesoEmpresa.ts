import type { NextRequest } from "next/server";

import { adminAuth, adminDb } from "@/lib/firebaseAdmin";

/*
 * Verifica que quien llama a la API sea un usuario logueado con acceso
 * a la empresa: propietario (companies/{id}.userId) o miembro activo
 * (companies/{id}/members/{uid} con estado "activo").
 *
 * El navegador debe mandar: Authorization: Bearer <ID token de Firebase>
 * Es la misma lógica que hasCompanyAccess() en firestore.rules.
 */
export type ResultadoAcceso =
  | { ok: true; uid: string }
  | { ok: false; status: 401 | 403 | 404; error: string };

export async function verificarAccesoEmpresa(
  req: NextRequest,
  empresaId: string
): Promise<ResultadoAcceso> {
  const header = req.headers.get("authorization") || "";
  const idToken = header.startsWith("Bearer ") ? header.slice(7).trim() : "";

  if (!idToken) {
    return { ok: false, status: 401, error: "Falta iniciar sesión." };
  }

  let uid: string;
  try {
    const decoded = await adminAuth.verifyIdToken(idToken);
    uid = decoded.uid;
  } catch {
    return { ok: false, status: 401, error: "Sesión inválida o vencida." };
  }

  const empresaRef = adminDb.collection("companies").doc(empresaId);
  const empresaSnap = await empresaRef.get();

  if (!empresaSnap.exists) {
    return { ok: false, status: 404, error: "Empresa no encontrada." };
  }

  if (empresaSnap.data()?.userId === uid) {
    return { ok: true, uid };
  }

  const miembroSnap = await empresaRef.collection("members").doc(uid).get();
  if (miembroSnap.exists && miembroSnap.data()?.estado === "activo") {
    return { ok: true, uid };
  }

  return { ok: false, status: 403, error: "No tenés acceso a esta empresa." };
}
