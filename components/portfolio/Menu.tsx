"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { CONTACTO, linkWhatsApp } from "@/lib/portfolio/datos";

const LINKS = [
  { href: "#proyectos", texto: "Proyectos" },
  { href: "#servicios", texto: "Servicios" },
  { href: "#webs", texto: "Webs" },
  { href: "#contacto", texto: "Contacto" },
];

/* Barra flotante en forma de píldora, centrada arriba.
 * Sobre la portada se ve solo el logo; al bajar se abre con los links. */
export function Menu() {
  const [abierto, setAbierto] = useState(false);
  const [completo, setCompleto] = useState(false);

  useEffect(() => {
    const alScroll = () => setCompleto(window.scrollY > window.innerHeight * 0.6);
    alScroll();
    window.addEventListener("scroll", alScroll, { passive: true });
    return () => window.removeEventListener("scroll", alScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = abierto ? "hidden" : "";
    const alTeclear = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    window.addEventListener("keydown", alTeclear);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", alTeclear);
    };
  }, [abierto]);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:top-4">
        <div className="pointer-events-auto flex items-center gap-1 rounded-full bg-[var(--n-oscuro)]/95 p-1.5 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)] ring-1 ring-white/10 backdrop-blur-md">
          <Link href="/" aria-label="NDI, inicio" className="flex h-10 items-center gap-2 rounded-full px-3" onClick={() => setAbierto(false)}>
            <Image src="/logo-ndi.png" alt="" width={24} height={24} className="h-6 w-6 object-contain" preload />
            <span className={`f-titulo text-sm font-semibold text-[var(--n-celeste)] transition-all ${completo ? "inline" : "hidden"} sm:inline`}>
              NDI
            </span>
          </Link>

          {/* Links: solo en escritorio y cuando ya se bajó de la portada */}
          <nav
            className={`hidden items-center overflow-hidden transition-all duration-500 lg:flex ${
              completo ? "max-w-[640px] opacity-100" : "max-w-0 opacity-0"
            }`}
          >
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="f-mono rounded-full px-3.5 py-2 text-[13px] font-bold tracking-wide whitespace-nowrap text-[var(--n-celeste)] uppercase transition hover:bg-white/10"
              >
                {l.texto}
              </a>
            ))}
          </nav>

          <a
            href={linkWhatsApp()}
            target="_blank"
            rel="noopener noreferrer"
            className={`f-mono hidden h-10 items-center rounded-full bg-[var(--n-celeste)] px-5 text-[13px] font-bold tracking-wide text-[var(--n-oscuro)] uppercase transition hover:bg-white lg:flex ${
              completo ? "" : "lg:hidden"
            }`}
          >
            Hablemos
          </a>

          <button
            type="button"
            onClick={() => setAbierto((v) => !v)}
            aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={abierto}
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-[var(--n-celeste)] ring-1 ring-[var(--n-celeste)]/40 transition hover:bg-white/10 lg:hidden"
          >
            <span className={`absolute h-px w-4 bg-current transition-transform duration-300 ${abierto ? "rotate-45" : "-translate-y-[3px]"}`} />
            <span className={`absolute h-px w-4 bg-current transition-transform duration-300 ${abierto ? "-rotate-45" : "translate-y-[3px]"}`} />
          </button>
        </div>
      </header>

      {/* Menú de pantalla completa (celular y tablet) */}
      <div
        className={`ndi-ruido fixed inset-0 z-40 flex flex-col bg-[var(--n-oscuro)] px-6 pt-24 pb-8 transition-all duration-500 lg:hidden ${
          abierto ? "opacity-100" : "pointer-events-none -translate-y-4 opacity-0"
        }`}
        aria-hidden={!abierto}
      >
        <nav className="flex flex-1 flex-col justify-center gap-1">
          {LINKS.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              tabIndex={abierto ? 0 : -1}
              onClick={() => setAbierto(false)}
              className={`f-titulo text-5xl font-semibold text-[var(--n-claro)] transition-all duration-500 ${
                abierto ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
              }`}
              style={{ transitionDelay: abierto ? `${100 + i * 60}ms` : "0ms" }}
            >
              {l.texto}
            </a>
          ))}
        </nav>
        <a
          href={linkWhatsApp()}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={abierto ? 0 : -1}
          className="f-mono flex h-14 items-center justify-center rounded-full bg-[var(--n-celeste)] text-sm font-bold tracking-widest text-[var(--n-oscuro)] uppercase"
        >
          Hablemos
        </a>
        <div className="f-mono mt-6 flex justify-between text-xs text-[var(--n-celeste)]/70">
          <a href={CONTACTO.instagram} target="_blank" rel="noopener noreferrer" tabIndex={abierto ? 0 : -1}>
            Instagram
          </a>
          <Link href="/login" tabIndex={abierto ? 0 : -1}>
            Acceso clientes →
          </Link>
        </div>
      </div>
    </>
  );
}
