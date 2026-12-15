"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, ChevronRight, ChevronLeft, ArrowUpRight, MessageCircle } from "lucide-react";
import { COLECCIONES, skinSrc, type Coleccion } from "../skins";
import { fontVars } from "../fonts";

export default function ETS2Collections() {
  const [sel, setSel] = useState<Coleccion | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!sel) return;
    const onKey = (e: KeyboardEvent) => {
      if (preview === null) {
        if (e.key === "Escape") setSel(null);
        return;
      }
      if (e.key === "ArrowRight") setPreview((p) => (p !== null && p < sel.count - 1 ? p + 1 : p));
      else if (e.key === "ArrowLeft") setPreview((p) => (p !== null && p > 0 ? p - 1 : p));
      else if (e.key === "Escape") setPreview(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview, sel]);

  // La carpeta queda abierta debajo de la foto ampliada, así no pierde el scroll.
  const modal = sel && (
    <div className={`p2 p2-modal ${fontVars}`} onClick={() => setSel(null)} role="dialog" aria-modal="true" aria-label={sel.name}>
      <div className="p2-modal__box" onClick={(e) => e.stopPropagation()}>
        <div className="p2-modal__head">
          <div>
            <h3 className="p2-title" style={{ fontSize: "clamp(1.4rem, 2.4vw, 2rem)", textAlign: "left" }}>{sel.name}</h3>
            <p className="p2-label" style={{ margin: 0, opacity: 0.6 }}>{sel.count} variantes · tocá una para ampliarla</p>
          </div>
          <button className="p2-round" onClick={() => setSel(null)} aria-label="Cerrar"><X className="w-5 h-5" /></button>
        </div>
        <div className="p2-modal__grid">
          {Array.from({ length: sel.count }, (_, i) => (
            <button key={i} onClick={() => setPreview(i)} aria-label={`Ampliar ${sel.name} #${i + 1}`}>
              <img src={skinSrc(sel.key, i + 1)} alt={`${sel.name} #${i + 1}`} loading="lazy" decoding="async" width={280} height={280} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const lightbox = sel && preview !== null && (
    <div className={`p2 p2-light-box ${fontVars}`} onClick={() => setPreview(null)} role="dialog" aria-modal="true">
      <span className="p2-label" style={{ position: "absolute", top: 20, left: 20 }}>
        {sel.name} ({preview + 1} / {sel.count})
      </span>
      <button className="p2-round" style={{ position: "absolute", top: 12, right: 12 }} onClick={() => setPreview(null)} aria-label="Cerrar">
        <X className="w-5 h-5" />
      </button>
      {preview > 0 && (
        <button className="p2-round" style={{ position: "absolute", left: 12, top: "50%" }} onClick={(e) => { e.stopPropagation(); setPreview(preview - 1); }} aria-label="Anterior">
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}
      <img key={preview} src={skinSrc(sel.key, preview + 1, "full")} alt={`${sel.name} #${preview + 1}`} onClick={(e) => e.stopPropagation()} />
      {preview < sel.count - 1 && (
        <button className="p2-round" style={{ position: "absolute", right: 12, top: "50%" }} onClick={(e) => { e.stopPropagation(); setPreview(preview + 1); }} aria-label="Siguiente">
          <ChevronRight className="w-6 h-6" />
        </button>
      )}
    </div>
  );

  return (
    <section className="p2-sec p2-light" id="colecciones">
      <div className="p2-wrap">
        <div className="p2-head">
          <h2 className="p2-title">Colecciones por modelo</h2>
          <p className="p2-sub">El archivo completo, ordenado por carrocería.</p>
        </div>

        <div className="p2-cols">
          {COLECCIONES.map((col) => (
            <button key={col.key} className="p2-col" onClick={() => setSel(col)}>
              <img src={skinSrc(col.key, 1)} alt="" loading="lazy" decoding="async" width={400} height={300} />
              <span className="p2-col__info">
                <span className="p2-tag">{col.count} fotos</span>
                <span className="p2-col__name">{col.name}</span>
              </span>
              <span className="p2-col__arrow"><ArrowUpRight className="w-5 h-5" /></span>
            </button>
          ))}

          {/* Ocupa el lugar vacío al lado de la última colección */}
          <div className="p2-col-cta">
            <div style={{ display: "flex", gap: 16, alignItems: "center", flex: "1 1 260px" }}>
              <span className="p2-col-cta__icon">
                <svg className="w-7 h-7 fill-current" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" /></svg>
              </span>
              <div>
                <h3 style={{ fontWeight: 700, fontSize: "1.2rem", margin: "0 0 4px", textTransform: "uppercase" }}>¿Querés alguna de estas skins?</h3>
                <p style={{ margin: 0, opacity: 0.75, fontSize: ".9rem" }}>Si querés alguna de estas pinturas argentinas, mandame un mensaje por Instagram y lo hablamos.</p>
              </div>
            </div>
            <a className="p2-btn p2-btn--dark" href="https://instagram.com/paseandoporets2" target="_blank" rel="noopener noreferrer">
              <MessageCircle className="w-4 h-4" /> Hablar por Instagram
            </a>
          </div>
        </div>
      </div>

      {mounted && createPortal(<>{modal}{lightbox}</>, document.body)}
    </section>
  );
}
