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
 * del botón y los UTM. Las descargas mandan el evento descarga
 * y el enlace a Mileo manda clic_mileo.
 */
export function Medicion() {
  useEffect(() => {
    const utm = utmDeLaVisita();

    function alHacerClic(e: MouseEvent) {
      if (e.type === "auxclick" && e.button !== 1) return;
      const a = (e.target as Element).closest<HTMLAnchorElement>("a[data-whatsapp], a[data-descarga], a[data-mileo]");
      if (!a) return;
      const { whatsapp, descarga, mileo, lugar } = a.dataset;
      const evento = whatsapp
        ? { event: "clic_whatsapp", motivo: whatsapp }
        : mileo
          ? { event: "clic_mileo", destino: mileo }
          : { event: "descarga", archivo: descarga };
      // Mileo recibe los mismos UTM con los que llegó la visita
      if (mileo) {
        const url = new URL(a.href);
        for (const [k, v] of Object.entries(utm)) url.searchParams.set(k, v);
        a.href = url.href;
      }
      (window.dataLayer ??= []).push({ ...evento, lugar, ...utm });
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
