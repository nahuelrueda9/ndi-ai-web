import Image from "next/image";

import { RevealOnScroll } from "@/components/Ui/RevealOnScroll";
import { ACERCA, CLIENTES } from "@/lib/portfolio/datos";

/* Posición y giro de las etiquetas que flotan sobre el texto grande. */
const POSICIONES = [
  { top: "-6%", left: "6%", giro: -4 },
  { top: "22%", right: "2%", giro: 3 },
  { top: "78%", left: "12%", giro: -2 },
];

export function Acerca() {
  const cinta = [...CLIENTES, ...CLIENTES];

  return (
    <>
      <section id="acerca" className="bg-[var(--n-claro)] px-5 py-28 sm:py-40">
        <p className="f-mono text-center text-[11px] font-bold tracking-widest uppercase">Acerca de NDI</p>

        <RevealOnScroll className="relative mx-auto mt-12 max-w-5xl">
          <p className="f-mono text-center text-[28px] leading-[1.15] font-bold tracking-[-0.01em] uppercase sm:text-[44px] lg:text-[56px]">
            {ACERCA.texto}
          </p>

          {ACERCA.etiquetas.map((t, i) => {
            const p = POSICIONES[i % POSICIONES.length];
            return (
              <span
                key={t}
                className="ndi-etiqueta f-mono absolute hidden rounded-full border border-[var(--n-tinta)] bg-[var(--n-celeste)] px-4 py-1.5 text-xs font-bold whitespace-nowrap shadow-sm sm:inline-block"
                style={{ top: p.top, left: p.left, right: p.right, rotate: `${p.giro}deg`, animationDelay: `${i * -2}s` }}
              >
                {t}
              </span>
            );
          })}
        </RevealOnScroll>

        {/* En celular las etiquetas van debajo del texto */}
        <div className="mt-8 flex flex-wrap justify-center gap-2 sm:hidden">
          {ACERCA.etiquetas.map((t, i) => (
            <span
              key={t}
              className="f-mono rounded-full border border-[var(--n-tinta)] bg-[var(--n-celeste)] px-3.5 py-1 text-[11px] font-bold"
              style={{ rotate: `${i % 2 ? 2 : -2}deg` }}
            >
              {t}
            </span>
          ))}
        </div>
      </section>

      {/* Cinta oscura con los nombres de clientes */}
      <div className="ndi-ruido overflow-hidden bg-[var(--n-oscuro)] py-5 text-[var(--n-celeste)]" aria-label="Clientes">
        <div className="ndi-cinta flex w-max items-center">
          {cinta.map((c, i) => (
            <span key={i} className="flex items-center" aria-hidden={i >= CLIENTES.length}>
              <Image src="/logo-ndi.png" alt="" width={34} height={34} className="mx-8 h-8 w-8 object-contain opacity-90" />
              <span className="f-mono text-2xl font-bold tracking-tight whitespace-nowrap uppercase sm:text-[34px]">{c}</span>
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
