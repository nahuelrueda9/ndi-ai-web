import React from "react";
import { DESTACADAS } from "../skins";

const FILAS = [0, 1, 2].map((r) => DESTACADAS.filter((_, i) => i % 3 === r));

export default function Catalogo() {
  return (
    <section className="p2-sec p2-light" id="catalogo" style={{ paddingInline: 0, overflow: "hidden" }}>
      <div className="p2-head" style={{ padding: "0 var(--gutter)" }}>
        <h2 className="p2-title">Catálogo de skins</h2>
        <p className="p2-sub">Pinturas argentinas hechas para el simulador, en movimiento.</p>
        <a className="p2-btn" href="#colecciones" style={{ marginTop: 16 }}>Ver colecciones</a>
      </div>
      <div className="p2-rows">
        {FILAS.map((fila, r) => (
          <div key={r} className={`p2-row ${r % 2 ? "p2-row--rev" : ""}`}>
            {/* Duplicada para que el loop sea continuo */}
            {[...fila, ...fila].map((s, i) => (
              <div key={i} className="p2-skin" aria-hidden={i >= fila.length}>
                <img src={s.src} alt={i < fila.length ? s.alt : ""} loading="lazy" decoding="async" width={320} height={320} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
