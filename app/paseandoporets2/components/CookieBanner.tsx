"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";

export default function CookieBanner() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Verificamos si el usuario ya aceptó las cookies previamente
    const cookieAccepted = localStorage.getItem("cookies_accepted");
    if (!cookieAccepted) {
      setShowBanner(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("cookies_accepted", "true");
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div className="p2-cookie" role="region" aria-label="Aviso de cookies">
      <p className="p2-label" style={{ margin: 0 }}>Privacidad y cookies</p>
      <p style={{ margin: 0 }}>
        Usamos almacenamiento local para que funcione la boletería interactiva. Más info en la{" "}
        <Link href="/paseandoporets2/privacidad.html">Política de Privacidad</Link>.
      </p>
      <button onClick={handleAccept} className="p2-btn p2-btn--dark p2-btn--block">Aceptar y continuar</button>
    </div>
  );
}
