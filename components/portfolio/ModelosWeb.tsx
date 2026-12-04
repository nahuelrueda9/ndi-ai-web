"use client";

import { useState } from "react";
import Image from "next/image";

import { RevealOnScroll } from "@/components/Ui/RevealOnScroll";
import { MODELOS_WEB, linkWhatsApp, type ModeloWeb } from "@/lib/portfolio/datos";

const BORDES = ["border-[var(--n-azul)]", "border-[var(--n-oscuro)]", "border-[#7c8db5]", "border-[var(--n-celeste-fuerte)]", "border-[#3b3b44]"];
const TEXTOS = ["text-[var(--n-azul)]", "text-[var(--n-oscuro)]", "text-[#5b6b94]", "text-[#6d82d6]", "text-[#3b3b44]"];

/* Tarjetas apiladas (como un mazo) que pasan de imagen al tocarlas. */
function Mazo({ m, i }: { m: ModeloWeb; i: number }) {
  const [vista, setVista] = useState(0);
  const borde = BORDES[i % BORDES.length];
  const total = m.imagenes.length;

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={() => setVista((v) => (v + 1) % total)}
        aria-label={`Ver otra pantalla de ${m.titulo}`}
        className="group relative w-full max-w-[340px]"
      >
        <span aria-hidden className={`absolute inset-0 -rotate-3 rounded-2xl border-[3px] bg-white ${borde}`} />
        <span aria-hidden className={`absolute inset-0 rotate-2 rounded-2xl border-[3px] bg-white ${borde}`} />
        <span className={`relative block overflow-hidden rounded-2xl border-[3px] bg-white p-2 transition-transform duration-300 group-hover:-translate-y-1 ${borde}`}>
          <span className="relative block aspect-[4/3] overflow-hidden rounded-lg">
            {m.imagenes.map((img, k) => (
              <Image
                key={img}
                src={img}
                alt={`${m.titulo}, pantalla ${k + 1}`}
                fill
                sizes="(max-width: 640px) 90vw, 340px"
                className={`object-cover object-top transition-opacity duration-500 ${k === vista ? "opacity-100" : "opacity-0"}`}
              />
            ))}
          </span>
          <span className="f-mono flex items-center justify-between px-1 pt-2 text-[11px]">
            <span className="flex gap-1">
              {m.imagenes.map((_, k) => (
                <span key={k} className={`h-1.5 w-1.5 rounded-full ${k === vista ? "bg-[var(--n-azul)]" : "bg-black/20"}`} />
              ))}
            </span>
            <span className="font-bold text-[var(--n-azul)] uppercase">Tocá ↺</span>
          </span>
        </span>
      </button>

      <p className={`f-titulo mt-5 text-lg font-semibold tracking-tight ${TEXTOS[i % TEXTOS.length]}`}>
        {m.titulo}
        <span className="f-mono ml-2 text-sm font-normal text-black/50">
          {vista + 1} / {total}
        </span>
      </p>
      <p className="f-titulo mt-1 max-w-[300px] text-center text-[13px] tracking-normal text-black/60">{m.descripcion}</p>
      <a
        href={linkWhatsApp(`¡Hola Nahuel! Me interesa una web como "${m.titulo}" (${m.categoria}).`)}
        target="_blank"
        rel="noopener noreferrer"
        className="f-mono mt-3 text-[11px] font-bold tracking-widest uppercase underline-offset-4 hover:underline"
      >
        Quiero una así →
      </a>
    </div>
  );
}

export function ModelosWeb() {
  return (
    <section id="webs" className="scroll-mt-20 bg-[var(--n-claro)] px-5 py-24 sm:px-8 sm:py-32">
      <RevealOnScroll className="text-center">
        <h2 className="f-titulo text-5xl font-semibold text-[var(--n-oscuro)] sm:text-[66px]">Páginas web</h2>
        <p className="f-titulo mt-3 text-sm tracking-normal sm:text-base">
          Modelos listos para tu negocio, con un panel para que los actualices vos.
        </p>
      </RevealOnScroll>

      <p className="f-mono mx-auto mt-14 max-w-6xl text-xs font-bold tracking-widest uppercase">Modelos</p>
      <div className="mx-auto mt-8 grid max-w-6xl gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
        {MODELOS_WEB.map((m, i) => (
          <RevealOnScroll key={m.id} delay={(i % 3) * 80}>
            <Mazo m={m} i={i} />
          </RevealOnScroll>
        ))}
      </div>
    </section>
  );
}
