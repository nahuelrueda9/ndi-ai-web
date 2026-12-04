import { NextRequest, NextResponse } from "next/server";
import { crearNotificacion } from "@/lib/notifications/notificationService";
import { enviarPushEmpresa } from "@/lib/notifications/push";
import { verificarAccesoEmpresa } from "@/lib/notifications/verificarAccesoEmpresa";

export const runtime = "nodejs";

/*
 * Envío manual de una notificación (campanita + push) desde el panel.
 * Solo para usuarios logueados con acceso a la empresa.
 *
 * Las reservas NO pasan por acá: las notifican en el servidor
 * app/api/public/appointments (pago en local) y
 * app/api/webhooks/mercadopago (pago aprobado).
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const empresaId = typeof body?.empresaId === "string" ? body.empresaId.trim() : "";
    const titulo =
      typeof body?.titulo === "string" && body.titulo.trim()
        ? body.titulo.trim()
        : "🔔 Notificación de prueba";
    const descripcion =
      (typeof body?.descripcion === "string" && body.descripcion.trim()) ||
      (typeof body?.mensaje === "string" && body.mensaje.trim()) ||
      "Si ves esto, las alertas de este dispositivo funcionan.";

    if (!empresaId) {
      return NextResponse.json({ error: "Falta empresaId" }, { status: 400 });
    }

    const acceso = await verificarAccesoEmpresa(req, empresaId);
    if (!acceso.ok) {
      return NextResponse.json({ error: acceso.error }, { status: acceso.status });
    }

    const url =
      typeof body?.url === "string" && body.url.startsWith("/")
        ? body.url
        : `/empresas/${empresaId}`;

    await crearNotificacion({
      empresaId,
      tipo: "sistema",
      titulo,
      descripcion,
      url,
      metadata: { origen: "panel", enviadoPor: acceso.uid },
    });

    const resultado = await enviarPushEmpresa({
      empresaId,
      titulo,
      cuerpo: descripcion,
      url,
      tag: `manual-${Date.now()}`,
    });

    return NextResponse.json({ ok: true, ...resultado });
  } catch (error) {
    console.error("[Notificacion API] Error inesperado:", error);
    const mensaje = error instanceof Error ? error.message : "Error inesperado";
    return NextResponse.json({ error: mensaje }, { status: 500 });
  }
}
