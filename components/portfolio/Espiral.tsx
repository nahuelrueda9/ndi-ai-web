"use client";

import { useEffect, useRef, useState } from "react";

import { ESPIRAL, FRASES_ESPIRAL } from "@/lib/portfolio/datos";

// Tarjetas en la espiral: todas las imágenes, con un mínimo de 20 (si hay menos, se repiten)
const CANTIDAD = Math.max(20, ESPIRAL.length);
// Grados entre una tarjeta y la siguiente (igual que la referencia)
const PASO_ANGULO = 30;

/* Portada: espiral 3D de trabajos que gira sola y se acelera al bajar. */
export function Espiral() {
  const escena = useRef<HTMLDivElement>(null);
  const espiral = useRef<HTMLDivElement>(null);
  const [paso, setPaso] = useState({ frase: 0, visible: true });

  /* Frases del centro: sale la frase entera, queda unos segundos y cambia a la siguiente. */
  useEffect(() => {
    let vivo = true;
    let espera: ReturnType<typeof setTimeout>;
    const ciclo = (frase: number) => {
      setPaso({ frase, visible: true });
      espera = setTimeout(() => {
        if (!vivo) return;
        setPaso({ frase, visible: false });
        espera = setTimeout(() => vivo && ciclo((frase + 1) % FRASES_ESPIRAL.length), 600);
      }, 3800);
    };
    ciclo(0);
    return () => {
      vivo = false;
      clearTimeout(espera);
    };
  }, []);

  useEffect(() => {
    const raiz = espiral.current;
    if (!raiz) return;
    const tarjetas = Array.from(raiz.querySelectorAll<HTMLElement>("[data-i]"));
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let giro = 0;
    let ultimo = performance.now();
    let cuadro = 0;

    // Medidas proporcionales a la pantalla, con las mismas proporciones que la referencia:
    // tarjeta ≈ 14,7% del alto, radio = 3,1 tarjetas y cada tarjeta baja 0,43 tarjetas.
    const medidas = () => {
      const ancho = Math.min(window.innerHeight * 0.147, window.innerWidth * 0.3);
      return { ancho, radio: ancho * 3.1, paso: ancho * 0.426 };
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
      const g = giro + extra;
      const recorrido = CANTIDAD * m.paso;
      const borde = recorrido / 2; // donde se cortaría: ahí la tarjeta ya es invisible
      const vuelta = (360 / PASO_ANGULO) * m.paso;

      tarjetas.forEach((el) => {
        const i = Number(el.dataset.i);
        // Tornillo: cada tarjeta gira y sube a la vez. Las de frente pasan por el centro, sobre la frase.
        const angulo = g - i * PASO_ANGULO;
        const yCrudo = i * m.paso - (g / PASO_ANGULO) * m.paso;
        const y = ((((yCrudo + borde) % recorrido) + recorrido) % recorrido) - borde;
        const frente = (Math.cos((angulo * Math.PI) / 180) + 1) / 2; // 1 = de frente, 0 = de espaldas
        // Se desvanecen al acercarse a los bordes de arriba y abajo, así nunca se ven cortadas
        const desvanecido = Math.max(0, Math.min(1, (borde - Math.abs(y)) / (vuelta * 0.36)));
        el.style.transform = `translate3d(0, ${y}px, 0) rotateY(${angulo}deg) translateZ(${m.radio}px)`;
        el.style.opacity = String((0.25 + 0.75 * frente) * desvanecido);
        el.style.filter = `brightness(${0.35 + 0.65 * frente})`;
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
    <section id="inicio" className="ndi-ruido relative h-[100svh] min-h-[560px] overflow-hidden bg-black text-[var(--n-celeste)]">
      <h1 className="sr-only">NDI | Diseño gráfico y páginas web para negocios de toda Argentina</h1>

      <div
        ref={escena}
        className="ndi-espiral-escena absolute inset-0 flex items-center justify-center"
        style={{ transform: "translate(0, 12%) scale(1.35)" }}
      >
        <div ref={espiral} className="ndi-espiral h-0 w-0" style={{ transform: "rotateX(-6deg) rotateZ(-4deg)" }}>
          {imagenes.map((src, i) => (
            <div key={i} data-i={i} className="ndi-espiral__tarjeta" aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" loading={i < 10 ? "eager" : "lazy"} decoding="async" />
            </div>
          ))}
          {/* Frase en el centro de la espiral (z = 0): las tarjetas de adelante pasan por encima */}
          <p
            aria-live="polite"
            className="ndi-espiral__frase f-mono font-bold"
            style={{ opacity: paso.visible ? 1 : 0 }}
          >
            <Frase texto={FRASES_ESPIRAL[paso.frase]} />
          </p>
        </div>
      </div>

      {/* Viñeta para fundir los bordes */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(0,0,0,0.85)_85%)]" />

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

/* Arma la frase: "|" corta la línea y *texto* sale en cursiva. */
function Frase({ texto }: { texto: string }) {
  return texto.split("|").map((linea, l) => (
    <span key={l} className="block">
      {linea
        .trim()
        .split(/(\*[^*]+\*)/)
        .filter(Boolean)
        .map((trozo, k) =>
          trozo.startsWith("*") ? (
            <em key={k} className="font-normal italic">
              {trozo.slice(1, -1)}
            </em>
          ) : (
            <span key={k}>{trozo}</span>
          ),
        )}
    </span>
  ));
}
