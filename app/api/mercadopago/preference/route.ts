import { NextResponse } from "next/server";
import { MercadoPagoConfig, Preference } from "mercadopago";

import { adminDb } from "@/lib/firebaseAdmin";

const accessToken =
  process.env.MERCADOPAGO_ACCESS_TOKEN || process.env.MP_ACCESS_TOKEN;

const client = new MercadoPagoConfig({
  accessToken: accessToken!,
});

const MINUTOS_PARA_PAGAR = 30;

// Fecha y hora actual en Argentina como "AAAA-MM-DD HH:MM", comparable como texto.
function ahoraArgentina() {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date());
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      empresaId,
      servicioId,
      nombreCliente,
      telefono,
      email,
      servicio,
      fecha,
      hora,
      duracionMinutos,
      precio, // Puede ser el precio del corte o el monto de la seña que envíe el cliente
      notas,
    } = body;

    const montoFinal = Number(precio);
    if (!empresaId || !servicio || !fecha || !hora || isNaN(montoFinal) || montoFinal <= 0) {
      return NextResponse.json(
        { error: "Datos de reserva o precio inválidos para procesar el pago." },
        { status: 400 }
      );
    }

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(String(fecha)) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(String(hora)) ||
      `${fecha} ${hora}` <= ahoraArgentina()
    ) {
      return NextResponse.json(
        { error: "Ese horario ya pasó o no es válido. Elegí otro." },
        { status: 409 }
      );
    }

    // El monto viene del navegador: solo se acepta si es la seña configurada o el precio real del servicio.
    if (
      typeof empresaId !== "string" ||
      typeof servicioId !== "string" ||
      !empresaId ||
      !servicioId ||
      empresaId.includes("/") ||
      servicioId.includes("/")
    ) {
      return NextResponse.json({ error: "Datos de reserva inválidos." }, { status: 400 });
    }
    const empresaRef = adminDb.collection("companies").doc(empresaId);
    const [empresaSnap, servicioSnap] = await Promise.all([
      empresaRef.get(),
      empresaRef.collection("catalog").doc(servicioId).get(),
    ]);
    const sena = empresaSnap.data()?.senaConfig as
      | { habilitada?: boolean; monto?: number }
      | undefined;
    const montoSena =
      sena && sena.habilitada !== false ? Number(sena.monto) || 0 : 0;
    const precioServicio = Number(servicioSnap.data()?.precio) || 0;
    const montoPermitido =
      (montoSena > 0 && montoFinal === montoSena) ||
      (precioServicio > 0 && montoFinal === precioServicio);
    if (!empresaSnap.exists || !servicioSnap.exists || !montoPermitido) {
      return NextResponse.json(
        { error: "El monto a pagar no coincide con el del negocio. Recargá la página." },
        { status: 400 }
      );
    }

    // 1. Detectar el dominio exacto desde el que el cliente hace la reserva
    const host = req.headers.get("host") || "www.eddubarber.com";
    const protocol = host.includes("localhost") ? "http" : "https";
    const siteUrl = `${protocol}://${host}`;

    const preference = new Preference(client);

    const result = await preference.create({
      body: {
        items: [
          {
            id: String(servicioId || "turno"),
            title: `Seña Reserva: ${servicio}`,
            quantity: 1,
            unit_price: montoFinal, // Cobrará los 5000 (o lo que le pases en 'precio')
            currency_id: "ARS",
          },
        ],
        metadata: {
          empresa_id: empresaId,
          servicio_id: servicioId || "",
          nombre_cliente: nombreCliente,
          telefono: telefono || "",
          email: email || "",
          servicio,
          fecha,
          hora,
          duracion_minutos: Number(duracionMinutos) || 30,
          notas: notas || "",
        },
        // 2. Redirección dinámica según el sitio donde reservó
        back_urls: {
          success: `${siteUrl}/reserva/exito`,
          failure: `${siteUrl}/reserva/error`,
          pending: `${siteUrl}/reserva/error`,
        },
        auto_return: "approved",
        // El link vence: así no se puede pagar días después un turno que ya pasó.
        expires: true,
        expiration_date_from: new Date().toISOString(),
        expiration_date_to: new Date(Date.now() + MINUTOS_PARA_PAGAR * 60_000).toISOString(),
        date_of_expiration: new Date(Date.now() + MINUTOS_PARA_PAGAR * 60_000).toISOString(),
        notification_url: `${siteUrl}/api/webhooks/mercadopago`,
      },
    });

    return NextResponse.json({ init_point: result.init_point });
  } catch (error) {
    console.error("Error al crear preferencia MP:", error);
    return NextResponse.json(
      { error: "Error al generar el pago en Mercado Pago." },
      { status: 500 }
    );
  }
}