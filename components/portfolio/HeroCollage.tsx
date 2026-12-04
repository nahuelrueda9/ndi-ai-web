"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

import { COLLAGE, linkWhatsApp } from "@/lib/portfolio/datos";

/* Posición, tamaño y giro de cada imagen del collage (en % de la portada).
 * "movil: false" la oculta en pantallas chicas para que no tape el texto. */
const LUGARES = [
  { top: "9%", left: "4%", w: "22%", giro: -6, prof: 0.25, movil: true },
  { top: "6%", left: "70%", w: "20%", giro: 5, prof: 0.4, movil: true },
  { top: "40%", left: "-3%", w: "17%", giro: 4, prof: 0.55, movil: false },
  { top: "36%", left: "82%", w: "19%", giro: -5, prof: 0.3, movil: false },
  { top: "70%", left: "6%", w: "20%", giro: 7, prof: 0.45, movil: false },
  { top: "72%", left: "68%", w: "23%", giro: -4, prof: 0.2, movil: false },
  { top: "2%", left: "38%", w: "14%", giro: 3, prof: 0.6, movil: false },
  { top: "84%", left: "40%", w: "15%", giro: -3, prof: 0.35, movil: false },
];

export function HeroCollage() {
  const capa = useRef<HTMLDivElement>(null);

  // Parallax suave: cada imagen se desplaza a distinta velocidad al bajar
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cuadro = 0;
    const mover = () => {
      cuadro = 0;
      const y = window.scrollY;
      capa.current?.querySelectorAll<HTMLElement>("[data-prof]").forEach((el) => {
        el.style.transform = `translateY(${-y * Number(el.dataset.prof)}px) rotate(${el.dataset.giro}deg)`;
      });
    };
    const alScroll = () => {
      if (!cuadro) cuadro = requestAnimationFrame(mover);
    };
    window.addEventListener("scroll", alScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", alScroll);
      cancelAnimationFrame(cuadro);
    };
  }, []);

  return (
    <section id="inicio" className="relative flex min-h-[100svh] items-center justify-center overflow-hidden pt-16">
      <div ref={capa} aria-hidden className="pointer-events-none absolute inset-0">
        {COLLAGE.slice(0, LUGARES.length).map((src, i) => {
          const l = LUGARES[i];
          return (
            <div
              key={src}
              data-prof={l.prof}
              data-giro={l.giro}
              className={`absolute ${l.movil ? "block" : "hidden md:block"}`}
              style={{ top: l.top, left: l.left, width: `max(${l.w}, 120px)`, transform: `rotate(${l.giro}deg)` }}
            >
              <div
                className="ndi-flota relative aspect-[4/3] overflow-hidden rounded-md shadow-2xl shadow-black/60 ring-1 ring-white/10"
                style={{ animationDelay: `${i * -1.2}s` }}
              >
                <Image src={src} alt="" fill sizes="(max-width: 768px) 40vw, 24vw" className="object-cover opacity-80" />
              </div>
            </div>
          );
        })}
        {/* Viñeta para que el texto siempre se lea */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#1c1c1e_22%,rgba(28,28,30,0.55)_55%,transparent_80%)]" />
      </div>

      <div className="relative z-10 max-w-3xl px-6 text-center">
        <p className="ndi-mono text-[11px] text-[var(--p-suave)]">Estudio de diseño gráfico &amp; web · Argentina</p>

        <h1 className="mt-6 text-5xl leading-[1.02] font-light sm:text-7xl md:text-8xl">
          Una marca <em className="font-black">piola</em>
          <br />
          no se hace sola,
          <br />
          <em className="font-black">se construye.</em>
        </h1>

        <p className="mx-auto mt-7 max-w-md text-sm leading-relaxed text-[var(--p-suave)] sm:text-base">
          Logos, redes y páginas web para negocios de todo el país. Trabajo 100% remoto, con atención directa.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href={linkWhatsApp()}
            target="_blank"
            rel="noopener noreferrer"
            className="ndi-mono inline-flex w-full items-center justify-center rounded-full bg-[var(--p-azul)] px-8 py-3.5 text-xs text-white transition hover:brightness-110 sm:w-auto"
          >
            Hablemos
          </a>
          <a
            href="#proyectos"
            className="ndi-mono inline-flex w-full items-center justify-center rounded-full border border-[var(--p-linea)] px-8 py-3.5 text-xs transition hover:bg-white/5 sm:w-auto"
          >
            Ver proyectos ↓
          </a>
        </div>
      </div>
    </section>
  );
}
