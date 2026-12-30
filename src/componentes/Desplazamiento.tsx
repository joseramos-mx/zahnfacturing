"use client";

import { useEffect } from "react";
import "lenis/dist/lenis.css";

/** Suaviza la rueda del mouse con Lenis. En pantallas táctiles queda el scroll normal del teléfono. */
export function Desplazamiento() {
  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: no-preference) and (pointer: fine)").matches) return;
    let lenis: { destroy(): void } | undefined;
    let vivo = true;
    import("lenis").then(({ default: Lenis }) => {
      if (vivo) lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.1 });
    }, () => {}); // si no carga queda el scroll del navegador
    return () => {
      vivo = false;
      lenis?.destroy();
    };
  }, []);
  return null;
}
