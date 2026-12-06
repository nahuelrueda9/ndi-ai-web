"use client";

import { useEffect, useRef } from "react";

import { ESPIRAL } from "@/lib/portfolio/datos";

const PASO_ANGULO = 30; // grados entre una tarjeta y la siguiente
// Tarjetas en la espiral: todas las imágenes, con un mínimo de 20 (si hay menos, se repiten)
const CANTIDAD = Math.max(20, ESPIRAL.length);

/* Portada: espiral 3D de trabajos que gira sola y se acelera al bajar. */
export function Espiral() {
  const escena = useRef<HTMLDivElement>(null);
  const espiral = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const raiz = espiral.current;
    if (!raiz) return;
    const tarjetas = Array.from(raiz.querySelectorAll<HTMLElement>("[data-i]"));
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let giro = 0;
    let ultimo = performance.now();
    let cuadro = 0;

    const medidas = () => {
      const movil = window.innerWidth < 768;
      return { ancho: movil ? 104 : 158, radio: movil ? 250 : 470, paso: movil ? 24 : 34 };
    };
    let m = medidas();
    const alRedimensionar = () => {
      m = medidas();
      raiz.style.setProperty("--ancho", `${m.ancho}px`);
    };
    alRedimensionar();

    const dibujar = (t: number) => {
      const dt = Math.min(64, t - ultimo);
      ultimo = t;
      const extra = window.scrollY * 0.12;
      if (!reducido) giro += dt * 0.012;
      const total = (CANTIDAD - 1) * m.paso;

      tarjetas.forEach((el) => {
        const i = Number(el.dataset.i);
        const angulo = i * PASO_ANGULO - giro - extra;
        const rad = (angulo * Math.PI) / 180;
        const frente = Math.cos(rad); // 1 = de frente, -1 = de espaldas
        const y = i * m.paso - total / 2;
        el.style.transform = `translate3d(0, ${y}px, 0) rotateY(${angulo}deg) translateZ(${m.radio}px)`;
        el.style.opacity = String(0.35 + 0.65 * ((frente + 1) / 2));
        el.style.filter = `brightness(${0.4 + 0.6 * ((frente + 1) / 2)})`;
        el.style.zIndex = String(Math.round((frente + 1) * 100));
      });
      cuadro = requestAnimationFrame(dibujar);
    };
    cuadro = requestAnimationFrame(dibujar);
    window.addEventListener("resize", alRedimensionar);
    return () => {
      cancelAnimationFrame(cuadro);
      window.removeEventListener("resize", alRedimensionar);
    };
  }, []);

  const imagenes = Array.from({ length: CANTIDAD }, (_, i) => ESPIRAL[i % ESPIRAL.length]);

  return (
    <section id="inicio" className="ndi-ruido relative h-[100svh] min-h-[560px] overflow-hidden bg-[var(--n-negro)] text-[var(--n-celeste)]">
      <h1 className="sr-only">NDI | Diseño gráfico y páginas web para negocios de toda Argentina</h1>

      <div ref={escena} className="ndi-espiral-escena absolute inset-0 flex items-center justify-center">
        <div ref={espiral} className="ndi-espiral h-0 w-0" style={{ transform: "rotateX(-6deg) rotateZ(-4deg)" }}>
          {imagenes.map((src, i) => (
            <div key={i} data-i={i} className="ndi-espiral__tarjeta" aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" loading={i < 10 ? "eager" : "lazy"} decoding="async" />
            </div>
          ))}
        </div>
      </div>

      {/* Viñeta para fundir los bordes */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(12,12,14,0.85)_85%)]" />

      <p className="f-mono absolute bottom-7 left-6 text-xs leading-5 font-bold tracking-widest uppercase sm:bottom-10 sm:left-10">
        Estudio gráfico &amp; web
        <br />
        Argentina
      </p>
      <a
        href="#acerca"
        aria-label="Bajar"
        className="absolute right-6 bottom-7 flex h-11 w-11 items-center justify-center rounded-full ring-1 ring-[var(--n-celeste)]/60 transition hover:bg-white/10 sm:right-10 sm:bottom-10"
      >
        ↓
      </a>
    </section>
  );
}
