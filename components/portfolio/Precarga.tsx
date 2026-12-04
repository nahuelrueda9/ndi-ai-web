"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

/* Pantalla de carga con el logo y un contador de 000 a 100.
 * Se muestra una sola vez por visita (sessionStorage) y se puede saltar. */
export function Precarga() {
  const [visible, setVisible] = useState(true);
  const [saliendo, setSaliendo] = useState(false);
  const [cuenta, setCuenta] = useState(0);

  useEffect(() => {
    let yaVista = false;
    try {
      yaVista = sessionStorage.getItem("ndi-precarga") === "1";
    } catch {}
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (yaVista || reducido) {
      setVisible(false);
      return;
    }

    const inicio = performance.now();
    const duracion = 1600;
    let cuadro = requestAnimationFrame(function avanzar(t) {
      const p = Math.min(1, (t - inicio) / duracion);
      setCuenta(Math.round(100 * (1 - Math.pow(1 - p, 2))));
      if (p < 1) cuadro = requestAnimationFrame(avanzar);
      else terminar();
    });
    return () => cancelAnimationFrame(cuadro);
  }, []);

  function terminar() {
    try {
      sessionStorage.setItem("ndi-precarga", "1");
    } catch {}
    setSaliendo(true);
    setTimeout(() => setVisible(false), 700);
  }

  if (!visible) return null;

  return (
    <div
      className={`ndi-ruido fixed inset-0 z-[100] flex items-center justify-center bg-[var(--n-oscuro)] transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        saliendo ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <Image src="/logo-ndi.png" alt="NDI" width={110} height={110} className="h-24 w-24 object-contain" preload />
      <span className="f-mono absolute bottom-6 left-6 text-xs tracking-widest text-[var(--n-celeste)] sm:bottom-8 sm:left-10">
        {String(cuenta).padStart(3, "0")}
      </span>
      <button
        type="button"
        onClick={terminar}
        className="f-mono absolute right-6 bottom-6 text-xs font-bold tracking-widest text-[var(--n-celeste)] uppercase hover:text-white sm:right-10 sm:bottom-8"
      >
        Saltar
      </button>
    </div>
  );
}
