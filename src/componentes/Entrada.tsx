"use client";

import { useEffect } from "react";

/** Las tarjetas que aún no se ven entran con un movimiento corto, una sola vez. */
export function Entrada() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observador = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        e.target.classList.remove("por-entrar");
        observador.unobserve(e.target);
      }
    });
    const tarjetas = document.querySelectorAll("[data-entrada]");
    for (const t of tarjetas) {
      if (t.getBoundingClientRect().top < innerHeight) continue;
      t.classList.add("por-entrar");
      observador.observe(t);
    }
    return () => {
      observador.disconnect();
      for (const t of tarjetas) t.classList.remove("por-entrar");
    };
  }, []);
  return null;
}
