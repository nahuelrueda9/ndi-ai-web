"use client";

import { useEffect, useRef, useState } from "react";

import { MOSTRAR_PRECIOS, SERVICIOS, linkWhatsApp, type ColorTarjeta } from "@/lib/portfolio/datos";

const COLORES: Record<ColorTarjeta, string> = {
  oscuro: "bg-[var(--n-oscuro)] text-[var(--n-claro)]",
  claro: "bg-[var(--n-claro)] text-[var(--n-tinta)]",
  azul: "bg-[var(--n-azul)] text-white",
  blanco: "bg-white text-[var(--n-tinta)]",
};

/* Medidas de la soga según el ancho de pantalla. */
function medidas(ancho: number) {
  if (ancho < 640) return { tarjeta: 230, separacion: 270, alto: 300, ola: 70 };
  return { tarjeta: 300, separacion: 370, alto: 330, ola: 110 };
}

/* Servicios colgados de una soga. La sección queda fija y las tarjetas
 * avanzan de costado mientras se baja (GSAP ScrollTrigger). */
export function Servicios() {
  const seccion = useRef<HTMLElement>(null);
  const pista = useRef<HTMLDivElement>(null);
  const [m, setM] = useState(() => medidas(1440));

  useEffect(() => {
    const actualizar = () => setM(medidas(window.innerWidth));
    actualizar();
    window.addEventListener("resize", actualizar);
    return () => window.removeEventListener("resize", actualizar);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let limpiar = () => {};
    let cancelado = false;

    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelado || !seccion.current || !pista.current) return;
      gsap.registerPlugin(ScrollTrigger);

      const ctx = gsap.context(() => {
        const recorrido = () => Math.max(0, pista.current!.scrollWidth - window.innerWidth);
        gsap.to(pista.current, {
          x: () => -recorrido(),
          ease: "none",
          scrollTrigger: {
            trigger: seccion.current,
            start: "top top",
            end: () => `+=${recorrido()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
      }, seccion);
      limpiar = () => ctx.revert();
    })();

    return () => {
      cancelado = true;
      limpiar();
    };
  }, [m]);

  // Posición de cada tarjeta: alternan arriba y abajo para formar la ola
  const margen = 60;
  const puntos = SERVICIOS.map((_, i) => ({
    x: margen + i * m.separacion,
    y: i % 2 === 0 ? 40 : 40 + m.ola,
    giro: [-3, 2, -2, 3, -2.5, 2.5][i % 6],
  }));
  const anchoPista = margen * 2 + (SERVICIOS.length - 1) * m.separacion + m.tarjeta + 200;
  const altoPista = m.alto + m.ola + 80;

  // Soga: une el costado derecho de cada tarjeta con el izquierdo de la siguiente
  let soga = `M -40 ${puntos[0].y + m.alto * 0.45} L ${puntos[0].x} ${puntos[0].y + m.alto * 0.45}`;
  puntos.forEach((p, i) => {
    const sig = puntos[i + 1];
    const desdeX = p.x + m.tarjeta;
    const desdeY = p.y + m.alto * 0.45;
    if (!sig) {
      soga += ` M ${desdeX} ${desdeY} C ${desdeX + 120} ${desdeY + 60}, ${desdeX + 160} ${desdeY - 10}, ${anchoPista} ${desdeY + 30}`;
      return;
    }
    const hastaX = sig.x;
    const hastaY = sig.y + m.alto * 0.45;
    const medio = (desdeX + hastaX) / 2;
    soga += ` M ${desdeX} ${desdeY} C ${medio} ${desdeY + 70}, ${medio} ${hastaY - 70}, ${hastaX} ${hastaY}`;
  });

  return (
    <section
      ref={seccion}
      id="servicios"
      className="flex min-h-[100svh] flex-col justify-center overflow-hidden bg-[var(--n-celeste)] py-24 text-[var(--n-tinta)]"
    >
      <div className="px-5 text-center">
        <h2 className="f-titulo text-5xl font-semibold sm:text-[66px]">Servicios</h2>
        <p className="f-titulo mt-3 text-sm tracking-normal sm:text-base">Lo que hacemos para que una idea se convierta en marca.</p>
      </div>

      <div className="mt-10 overflow-x-auto [scrollbar-width:none] motion-safe:overflow-visible">
        <div ref={pista} className="relative" style={{ width: anchoPista, height: altoPista }}>
          <svg aria-hidden className="absolute inset-0 overflow-visible" width={anchoPista} height={altoPista}>
            <path d={soga} fill="none" stroke="var(--n-tinta)" strokeWidth="2.5" strokeLinecap="round" />
          </svg>

          {SERVICIOS.map((s, i) => {
            const p = puntos[i];
            return (
              <article
                key={s.titulo}
                className={`absolute flex flex-col justify-end rounded-2xl border-2 border-[var(--n-tinta)] p-5 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.5)] sm:p-6 ${COLORES[s.color]}`}
                style={{ left: p.x, top: p.y, width: m.tarjeta, height: m.alto, rotate: `${p.giro}deg` }}
              >
                <span className="f-mono absolute top-5 left-5 text-xs opacity-80 sm:left-6">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="f-titulo text-xl leading-tight font-bold tracking-tight uppercase sm:text-2xl">{s.titulo}</h3>
                <p className="f-titulo mt-2 text-[13px] leading-snug tracking-normal opacity-90">{s.detalle}</p>
                {MOSTRAR_PRECIOS && s.desde && (
                  <p className="f-mono mt-3 text-xs font-bold">desde {s.desde}</p>
                )}
                <a
                  href={linkWhatsApp(`¡Hola Nahuel! Me interesa el servicio "${s.titulo}".`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="f-mono mt-4 self-start text-[11px] font-bold tracking-widest uppercase underline-offset-4 hover:underline"
                >
                  Consultar →
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
