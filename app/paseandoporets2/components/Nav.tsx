"use client";

import React, { useEffect, useState } from "react";

const LINKS = [
  ["#videos", "Videos"],
  ["#catalogo", "Catálogo"],
  ["#colecciones", "Colecciones"],
  ["#comunidad", "Comunidad"],
  ["#donar", "Donar"],
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  // El nav aparece recién cuando termina la animación del inicio.
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const revisar = () => {
      const hero = document.getElementById("inicio");
      setVisible(!hero || window.scrollY > hero.offsetHeight - 80);
    };
    revisar();
    window.addEventListener("scroll", revisar, { passive: true });
    window.addEventListener("resize", revisar);
    return () => { window.removeEventListener("scroll", revisar); window.removeEventListener("resize", revisar); };
  }, []);

  return (
    <>
      <header className={`p2-nav${visible ? "" : " p2-nav--oculto"}`} inert={!visible}>
        <a className="p2-nav__logo" href="#inicio" aria-label="Paseando por ETS 2, ir al inicio">
          <img src="/paseandoporets2/logo.webp" alt="" width={34} height={34} />
          <span>Paseando por ETS 2</span>
        </a>
        <nav className="p2-nav__links p2-label" aria-label="Principal">
          {LINKS.map(([href, txt]) => (
            <a key={href} className="p2-hide-m" href={href}>{txt}</a>
          ))}
          <a className="p2-btn" href="#boleteria">Boletería</a>
          <button className="p2-nav__menu" aria-label="Menú" aria-expanded={open} onClick={() => setOpen(!open)}>
            <i /><i />
          </button>
        </nav>
      </header>
      {open && visible && (
        <div className="p2-sheet" onClick={() => setOpen(false)}>
          <nav aria-label="Menú móvil">
            {LINKS.map(([href, txt]) => (
              <a key={href} href={href}>{txt}</a>
            ))}
            <a href="https://www.youtube.com/@paseandoporets2" target="_blank" rel="noopener noreferrer">YouTube ↗︎</a>
            <a href="https://instagram.com/paseandoporets2" target="_blank" rel="noopener noreferrer">Instagram ↗︎</a>
          </nav>
        </div>
      )}
    </>
  );
}
