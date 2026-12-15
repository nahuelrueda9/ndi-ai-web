"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DESTACADAS } from "../skins";

// 24 tarjetas = 2 vueltas justas de espiral, así ninguna se pisa. Salto de 11 para mezclar modelos.
const ESPIRAL = Array.from({ length: 24 }, (_, i) => DESTACADAS[(i * 11) % DESTACADAS.length]);
const N = ESPIRAL.length;
const STEP_A = 720 / N;

const FRASES = [
  "Las mejores empresas son argentinas.",
  "El viaje lo elegís vos.",
  "Cruzando el mapa.",
  "Mostrando los paisajes y rutas argentinas.",
  "Viajando por el juego.",
  "Paseando por ETS\u00a02.\nCada viaje lo armás vos.",
];

// Divide en letras (span.ch) sin cortar palabras; "\n" fuerza un salto de línea.
function Letras({ texto }: { texto: string }) {
  return (
    <>
      {texto.split(/(\n| +)/).map((p, j) =>
        p === "\n" ? <br key={j} /> : p.trim() === "" ? " " : (
          <span key={j} style={{ display: "inline-block", whiteSpace: "nowrap" }}>
            {[...p].map((c, k) => <span key={k} className="ch">{c}</span>)}
          </span>
        )
      )}
    </>
  );
}

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const helixRef = useRef<HTMLDivElement>(null);
  const msgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current!, helix = helixRef.current!;
    const cards = [...helix.children] as HTMLElement[];
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cw = 0, R = 0, stepY = 0, total = 0;
    const measure = () => {
      cw = Math.max(96, Math.min(170, innerWidth * 0.11));
      R = cw * (innerWidth < 700 ? 2.1 : 3.1);
      stepY = Math.max(cw * 0.3, (innerHeight * 1.5) / N);
      total = stepY * N;
      helix.style.setProperty("--cw", `${cw}px`);
    };
    measure();
    addEventListener("resize", measure);

    // Gira sola y acelera con el scroll; las de atrás se oscurecen.
    let rot = 0, vel = 0, lastY = scrollY, lastT = performance.now(), visible = true, raf = 0;
    const render = (t: number) => {
      const dt = Math.min(64, t - lastT) / 1000; lastT = t;
      const dy = scrollY - lastY; lastY = scrollY;
      vel += dy * 0.06; vel *= 0.92;
      if (!reduce) rot += dt * 9 + vel;
      if (visible) {
        const shift = (rot / STEP_A) * stepY;
        for (let i = 0; i < N; i++) {
          let y = (i * stepY - shift) % total; if (y < 0) y += total;
          y -= total / 2;
          const ang = i * STEP_A + rot;
          const face = (Math.cos((ang * Math.PI) / 180) + 1) / 2;
          const edge = 1 - Math.min(1, Math.max(0, (Math.abs(y) - total * 0.32) / (total * 0.18)));
          const el = cards[i];
          el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotateY(${ang.toFixed(2)}deg) translateZ(${R.toFixed(0)}px)`;
          el.style.opacity = (edge * (0.25 + 0.75 * face)).toFixed(3);
          el.style.filter = `brightness(${(0.35 + 0.65 * face).toFixed(2)})`;
        }
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(hero);

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const lines = gsap.utils.toArray<HTMLElement>(".p2-hero__line", msgRef.current);
      if (reduce) { gsap.set(lines[lines.length - 1], { opacity: 1 }); return; }
      // La espiral se aleja al bajar
      gsap.to(".p2-helix-stage", { scale: 0.8, opacity: 0.25, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
      // Entrada inicial
      gsap.from(".p2-helix-stage", { scale: 1.35, yPercent: 12, duration: 1.7, ease: "power3.out" });
      // Frases letra por letra
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.4 });
      lines.forEach((l) => {
        const ch = l.querySelectorAll(".ch");
        gsap.set(l, { opacity: 1 });
        gsap.set(ch, { yPercent: 110, opacity: 0, rotate: 6 });
        tl.to(ch, { yPercent: 0, opacity: 1, rotate: 0, duration: 0.7, stagger: 0.018, ease: "power3.out" })
          .to(ch, { yPercent: -90, opacity: 0, duration: 0.45, stagger: 0.01, ease: "power2.in" }, "+=1.5");
      });
    }, hero);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", measure);
      io.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <section ref={heroRef} className="p2-hero" id="inicio" aria-label="Inicio">
      <div className="p2-helix-stage" aria-hidden="true">
        <div ref={helixRef} className="p2-helix">
          {ESPIRAL.map((s) => (
            <div key={s.src} className="p2-helix__card">
              <img src={s.src} alt="" decoding="async" width={170} height={227} />
            </div>
          ))}
        </div>
      </div>
      <div className="p2-hero__veil" />
      <a className="p2-btn p2-hero__bol" href="#boleteria">Boletería</a>
      <h1 className="sr-only">Paseando por ETS 2: cada viaje lo armás vos.</h1>
      <div ref={msgRef} className="p2-hero__msg" aria-hidden="true">
        {FRASES.map((f) => (
          <p key={f} className="p2-hero__line"><Letras texto={f} /></p>
        ))}
      </div>
      <div className="p2-hero__foot p2-label">
        <span />
        <a className="p2-hero__down" href="#canal" aria-label="Bajar">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M7 1v12M1.5 7.5 7 13l5.5-5.5" /></svg>
        </a>
      </div>
    </section>
  );
}
