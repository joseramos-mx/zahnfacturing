"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

const LLAVE = "utm";

/** Los UTM de la visita. Se guardan para no perderlos si la página se recarga sin ellos. */
function utmDeLaVisita(): Record<string, string> {
  const nuevos = Object.fromEntries(
    [...new URLSearchParams(location.search)].filter(([k]) => k.startsWith("utm_")),
  );
  try {
    if (Object.keys(nuevos).length) {
      sessionStorage.setItem(LLAVE, JSON.stringify(nuevos));
      return nuevos;
    }
    return JSON.parse(sessionStorage.getItem(LLAVE) ?? "{}");
  } catch {
    return nuevos; // navegador con el almacenamiento bloqueado
  }
}

/**
 * Manda clic_whatsapp a dataLayer con el motivo (agendar o mandar), el lugar
 * del botón y los UTM.
 */
export function Medicion() {
  useEffect(() => {
    const utm = utmDeLaVisita();

    function alHacerClic(e: MouseEvent) {
      if (e.type === "auxclick" && e.button !== 1) return;
      const a = (e.target as Element).closest<HTMLAnchorElement>("a[data-whatsapp]");
      if (!a) return;
      (window.dataLayer ??= []).push({ event: "clic_whatsapp", motivo: a.dataset.whatsapp, lugar: a.dataset.lugar, ...utm });
    }
    document.addEventListener("click", alHacerClic);
    document.addEventListener("auxclick", alHacerClic);
    return () => {
      document.removeEventListener("click", alHacerClic);
      document.removeEventListener("auxclick", alHacerClic);
    };
  }, []);
  return null;
}
