"use client";

import { useState } from "react";
import Image from "next/image";

import { RevealOnScroll } from "@/components/Ui/RevealOnScroll";
import { MOSTRAR_FOTO, PREGUNTAS } from "@/lib/portfolio/datos";

export function SobreMi() {
  const [sinFoto, setSinFoto] = useState(!MOSTRAR_FOTO);

  return (
    <section id="sobre-mi" className="scroll-mt-20 border-y border-[var(--p-linea)]">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-24 sm:px-8 sm:py-32 md:grid-cols-[0.8fr_1.2fr]">
        <RevealOnScroll>
          {sinFoto ? (
            <div className="flex aspect-[4/5] items-center justify-center rounded-2xl bg-[var(--p-superficie)] ring-1 ring-[var(--p-linea)]">
              <Image src="/logo-ndi.png" alt="NDI" width={120} height={120} className="opacity-80" />
            </div>
          ) : (
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl ring-1 ring-[var(--p-linea)]">
              <Image
                src="/nahuel.jpg"
                alt="Nahuel Rueda"
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover object-top grayscale"
                onError={() => setSinFoto(true)}
              />
            </div>
          )}
        </RevealOnScroll>

        <RevealOnScroll delay={100}>
          <p className="ndi-mono text-[11px] text-[var(--p-suave)]">Sobre mí</p>
          <h2 className="mt-4 text-4xl leading-[1.05] font-light sm:text-6xl">
            Hola, soy <em className="font-black">Nahuel.</em>
          </h2>
          <div className="mt-6 max-w-xl space-y-4 text-base leading-relaxed text-[var(--p-suave)]">
            <p>
              Diseñador gráfico y desarrollador web. Hago marcas, contenido para redes y páginas web para negocios de toda Argentina.
            </p>
            <p>
              Diseño y programación en un solo lugar: tu logo, tus redes y tu web hablan el mismo idioma, sin coordinar con dos personas.
            </p>
          </div>
          <ul className="ndi-mono mt-8 flex flex-wrap gap-2 text-[10px]">
            {["Atención 1 a 1", "100% remoto", "Diseño + web"].map((t) => (
              <li key={t} className="rounded-full border border-[var(--p-linea)] px-3 py-1.5">
                {t}
              </li>
            ))}
          </ul>
        </RevealOnScroll>
      </div>
    </section>
  );
}

export function Preguntas() {
  const [abierta, setAbierta] = useState<number | null>(null);

  return (
    <section id="preguntas" className="mx-auto max-w-4xl scroll-mt-20 px-5 py-24 sm:px-8 sm:py-32">
      <RevealOnScroll>
        <p className="ndi-mono text-[11px] text-[var(--p-suave)]">Preguntas</p>
        <h2 className="mt-4 text-4xl leading-[1.05] font-light sm:text-5xl">
          Lo que <em className="font-black">siempre me preguntan.</em>
        </h2>
      </RevealOnScroll>

      <div className="mt-12 divide-y divide-[var(--p-linea)] border-y border-[var(--p-linea)]">
        {PREGUNTAS.map((f, i) => {
          const abiertaEsta = abierta === i;
          return (
            <div key={f.pregunta}>
              <button
                type="button"
                onClick={() => setAbierta(abiertaEsta ? null : i)}
                aria-expanded={abiertaEsta}
                className="flex w-full items-center justify-between gap-6 py-6 text-left text-lg transition hover:text-[var(--p-celeste)] sm:text-xl"
              >
                <span>{f.pregunta}</span>
                <span
                  aria-hidden
                  className={`text-2xl font-light text-[var(--p-azul)] transition-transform duration-300 ${abiertaEsta ? "rotate-45" : ""}`}
                >
                  +
                </span>
              </button>
              <div
                className={`grid transition-all duration-300 ${abiertaEsta ? "grid-rows-[1fr] pb-6 opacity-100" : "grid-rows-[0fr] opacity-0"}`}
              >
                <p className="overflow-hidden text-sm leading-relaxed text-[var(--p-suave)] sm:text-base">{f.respuesta}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
