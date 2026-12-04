"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { CONTACTO, linkWhatsApp } from "@/lib/portfolio/datos";

const LINKS = [
  { href: "#proyectos", texto: "Proyectos" },
  { href: "#servicios", texto: "Servicios" },
  { href: "#webs", texto: "Webs" },
  { href: "#sobre-mi", texto: "Sobre mí" },
  { href: "#preguntas", texto: "Preguntas" },
];

export function Menu() {
  const [abierto, setAbierto] = useState(false);
  const [conFondo, setConFondo] = useState(false);

  useEffect(() => {
    const alScroll = () => setConFondo(window.scrollY > 40);
    alScroll();
    window.addEventListener("scroll", alScroll, { passive: true });
    return () => window.removeEventListener("scroll", alScroll);
  }, []);

  // Bloquea el scroll de fondo con el menú abierto y lo cierra con Escape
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
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          conFondo && !abierto ? "bg-[#1c1c1e]/85 backdrop-blur-md border-b border-[var(--p-linea)]" : ""
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5" onClick={() => setAbierto(false)}>
            <Image src="/logo-ndi.png" alt="NDI" width={26} height={26} className="h-6 w-6 object-contain" preload />
            <span className="text-sm font-bold tracking-tight">
              NDI <span className="font-normal text-[var(--p-suave)]">| Diseño &amp; Web</span>
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            <a
              href={linkWhatsApp()}
              target="_blank"
              rel="noopener noreferrer"
              className="ndi-mono hidden rounded-full bg-[var(--p-azul)] px-4 py-2 text-[11px] font-medium text-white transition hover:brightness-110 sm:inline-flex"
            >
              Hablemos
            </a>
            <button
              type="button"
              onClick={() => setAbierto((v) => !v)}
              aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={abierto}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[var(--p-linea)] bg-white/5 transition hover:bg-white/10"
            >
              <span
                className={`absolute h-px w-4 bg-current transition-transform duration-300 ${
                  abierto ? "rotate-45" : "-translate-y-[4px]"
                }`}
              />
              <span
                className={`absolute h-px w-4 bg-current transition-transform duration-300 ${
                  abierto ? "-rotate-45" : "translate-y-[4px]"
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Menú de pantalla completa */}
      <div
        className={`fixed inset-0 z-40 flex flex-col bg-[#161618]/97 backdrop-blur-xl transition-opacity duration-300 ${
          abierto ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!abierto}
      >
        <nav className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 sm:px-8">
          <ul className="space-y-1 sm:space-y-2">
            {LINKS.map((l, i) => (
              <li
                key={l.href}
                className={`transition-all duration-500 ${abierto ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
                style={{ transitionDelay: abierto ? `${80 + i * 50}ms` : "0ms" }}
              >
                <a
                  href={l.href}
                  onClick={() => setAbierto(false)}
                  tabIndex={abierto ? 0 : -1}
                  className="group inline-flex items-baseline gap-4 text-5xl font-light tracking-tight transition hover:text-[var(--p-celeste)] sm:text-7xl"
                >
                  <span className="ndi-mono text-xs text-[var(--p-suave)]">0{i + 1}</span>
                  <span className="group-hover:italic group-hover:font-bold">{l.texto}</span>
                </a>
              </li>
            ))}
          </ul>

          <a
            href={linkWhatsApp()}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={abierto ? 0 : -1}
            className="ndi-mono mt-10 inline-flex w-full items-center justify-center rounded-full bg-[var(--p-azul)] py-4 text-sm text-white transition hover:brightness-110 sm:w-auto sm:self-start sm:px-12"
          >
            Hablemos
          </a>
        </nav>

        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-[var(--p-linea)] px-5 py-5 text-xs text-[var(--p-suave)] sm:px-8">
          <a href={CONTACTO.instagram} target="_blank" rel="noopener noreferrer" tabIndex={abierto ? 0 : -1} className="hover:text-white">
            Instagram {CONTACTO.instagramUsuario}
          </a>
          <Link href="/login" tabIndex={abierto ? 0 : -1} className="hover:text-white">
            Acceso clientes →
          </Link>
        </div>
      </div>
    </>
  );
}
