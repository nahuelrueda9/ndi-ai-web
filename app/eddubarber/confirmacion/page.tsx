"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Calendar, Scissors, Home } from "lucide-react";

type SearchParams = {
  status?: string;
  payment_id?: string;
  external_reference?: string;
  empresaId?: string;
};

export default function ConfirmacionTurnoPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const resolvedParams = use(searchParams);
  const [pagado, setPagado] = useState(false);

  useEffect(() => {
    async function procesarConfirmacion() {
      const esPagado =
        resolvedParams.status === "approved" || resolvedParams.status === "success";
      setPagado(esPagado);

      const idEmpresa = (resolvedParams.empresaId || "GDZmf3NX15fIDLfEidZl").trim();

      // Disparar notificación de respaldo si viene de la confirmación
      try {
        await fetch("/api/notificaciones/enviar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          keepalive: true,
          body: JSON.stringify({
            empresaId: idEmpresa,
            titulo: esPagado
              ? "💳 ¡Nuevo turno pagado (Mercado Pago)!"
              : "💈 ¡Nuevo turno confirmado!",
            descripcion: esPagado
              ? "Se registró y abonó la seña de un nuevo turno desde Mercado Pago."
              : "Se registró un nuevo turno para abonar en el local.",
            url: `/empresas/${idEmpresa}/agenda`,
          }),
        });
      } catch (error) {
        console.error("Error enviando notificación desde confirmación:", error);
      }
    }

    void procesarConfirmacion();
  }, [resolvedParams]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-black p-4 text-white selection:bg-[#ED192D]">
      <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900/90 p-6 text-center shadow-2xl sm:p-8">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-500">
          <CheckCircle2 className="h-10 w-10" />
        </div>

        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ED192D]">
          — RESERVA CONFIRMADA
        </p>
        <h1 className="mt-2 font-serif text-2xl font-extrabold text-white sm:text-3xl">
          ¡Tu turno está agendado!
        </h1>

        <p className="mt-3 text-xs leading-relaxed text-zinc-400 sm:text-sm">
          {pagado
            ? "Recibimos tu pago del adelanto por Mercado Pago. Te esperamos en la barbería en la fecha y hora seleccionadas."
            : "Tu reserva fue registrada correctamente para abonar en el local."}
        </p>

        <div className="mt-6 space-y-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-4 text-left">
          <div className="flex items-center gap-3 text-xs text-zinc-300 sm:text-sm">
            <Scissors className="h-4 w-4 shrink-0 text-[#ED192D]" />
            <span>Eddu Barber Studio</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-zinc-300 sm:text-sm">
            <Calendar className="h-4 w-4 shrink-0 text-[#ED192D]" />
            <span>Turno registrado en la agenda</span>
          </div>
        </div>

        <div className="mt-8 border-t border-zinc-800 pt-4">
          <Link
            href="/"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ED192D] px-5 py-3.5 text-xs font-bold text-white transition hover:bg-red-700 active:scale-95 sm:text-sm"
          >
            <Home className="h-4 w-4" />
            Volver a inicio
          </Link>
        </div>
      </div>
    </main>
  );
}