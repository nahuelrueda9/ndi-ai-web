"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import { RevealOnScroll } from "@/components/Ui/RevealOnScroll";
import { MODELOS_WEB, linkWhatsApp, type ModeloWeb } from "@/lib/portfolio/datos";

function TarjetaModelo({ m }: { m: ModeloWeb }) {
  const [vista, setVista] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setVista((v) => (v + 1) % m.imagenes.length), 4500);
    return () => clearInterval(t);
  }, [m.imagenes.length]);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-[var(--p-superficie)] ring-1 ring-[var(--p-linea)]">
      {/* Ventana de navegador */}
      <div className="flex items-center gap-1.5 border-b border-[var(--p-linea)] px-4 py-2.5">
        <span className="h-2 w-2 rounded-full bg-white/20" />
        <span className="h-2 w-2 rounded-full bg-white/20" />
        <span className="h-2 w-2 rounded-full bg-white/20" />
        <span className="ndi-mono ml-3 truncate text-[9px] text-[var(--p-suave)]">{m.categoria}</span>
      </div>
      <div className="relative aspect-[16/10] bg-black/30">
        {m.imagenes.map((img, i) => (
          <Image
            key={img}
            src={img}
            alt={`${m.titulo}, vista ${i + 1}`}
            fill
            sizes="(max-width: 640px) 100vw, 33vw"
            className={`object-cover object-top transition-opacity duration-1000 ${i === vista ? "opacity-100" : "opacity-0"}`}
          />
        ))}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl font-black italic">{m.titulo}</h3>
        <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[var(--p-suave)]">{m.descripcion}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {m.caracteristicas.map((c) => (
            <span key={c} className="rounded-full border border-[var(--p-linea)] px-2.5 py-1 text-[11px] text-[var(--p-suave)]">
              {c}
            </span>
          ))}
        </div>
        <a
          href={linkWhatsApp(`¡Hola Nahuel! Me interesa una web como "${m.titulo}" (${m.categoria}).`)}
          target="_blank"
          rel="noopener noreferrer"
          className="ndi-mono mt-5 inline-flex items-center justify-center rounded-full border border-[var(--p-linea)] py-2.5 text-[10px] transition hover:border-[var(--p-azul)] hover:bg-[var(--p-azul)] hover:text-white"
        >
          Quiero una así
        </a>
      </div>
    </article>
  );
}

export function ModelosWeb() {
  return (
    <section id="webs" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24 sm:px-8 sm:py-32">
      <RevealOnScroll>
        <p className="ndi-mono text-[11px] text-[var(--p-suave)]">Páginas web</p>
        <h2 className="mt-4 max-w-3xl text-4xl leading-[1.05] font-light sm:text-6xl">
          Webs que <em className="font-black">trabajan por vos.</em>
        </h2>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-[var(--p-suave)] sm:text-base">
          Modelos listos para adaptar a tu negocio. Todos incluyen un panel para que actualices precios, fotos y horarios vos mismo.
        </p>
      </RevealOnScroll>

      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {MODELOS_WEB.map((m, i) => (
          <RevealOnScroll key={m.id} delay={i * 60} className="h-full">
            <TarjetaModelo m={m} />
          </RevealOnScroll>
        ))}
      </div>
    </section>
  );
}
