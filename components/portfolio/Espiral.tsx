"use client";

import { useEffect, useRef, useState } from "react";

import { ESPIRAL, FRASES_ESPIRAL } from "@/lib/portfolio/datos";

// Tarjetas en la espiral: todas las imágenes, con un mínimo de 20 (si hay menos, se repiten)
const CANTIDAD = Math.max(20, ESPIRAL.length);
// Grados entre una tarjeta y la siguiente: dos vueltas justas, así al volver por abajo no se nota el salto
const PASO_ANGULO = 720 / CANTIDAD;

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

    const medidas = () => {
      const movil = window.innerWidth < 768;
      // Una vuelta completa ocupa casi toda la altura de la pantalla: las tarjetas de adelante
      // pasan arriba y abajo y dejan libre el centro para la frase
      const vuelta = window.innerHeight * 0.7;
      return { ancho: movil ? 120 : 200, radio: movil ? 240 : 560, paso: vuelta / (CANTIDAD / 2) };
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
        const angulo = i * PASO_ANGULO - giro - extra + 180;
        const rad = (angulo * Math.PI) / 180;
        const frente = Math.cos(rad); // 1 = de frente, -1 = de espaldas
        // Avanzan por la espiral como un tornillo: al salir por arriba vuelven por abajo (fuera de pantalla)
        const recorrido = total + m.paso;
        const avance = ((giro + extra) / PASO_ANGULO) * m.paso;
        const y = ((((i * m.paso - avance) % recorrido) + recorrido) % recorrido) - recorrido / 2;
        el.style.transform = `translate3d(0, ${y}px, 0) rotateY(${angulo}deg) translateZ(${m.radio}px)`;
        // Las de atrás se pierden en lo oscuro; solo brillan las de adelante
        const luz = Math.pow((frente + 1) / 2, 1.6);
        el.style.opacity = String(0.12 + 0.88 * luz);
        el.style.filter = `brightness(${0.18 + 0.82 * luz})`;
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
    <section id="inicio" className="ndi-ruido relative h-[100svh] min-h-[560px] overflow-hidden bg-black text-[var(--n-celeste)]">
      <h1 className="sr-only">NDI | Diseño gráfico y páginas web para negocios de toda Argentina</h1>

      <div ref={escena} className="ndi-espiral-escena absolute inset-0 flex items-center justify-center">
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
