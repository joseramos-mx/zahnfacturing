"use client";

import { useEffect, useRef } from "react";

const PASOS = 4;

/** Mueve el caso en 3D con el scroll y marca en la lista el paso que se está viendo. */
export function Caso3D() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const seccion = canvas.closest<HTMLElement>("[data-pasos]")!;
    const pasos = seccion.querySelectorAll<HTMLElement>("[data-paso]");
    let caso: { medir(): void; pintar(p: number): void } | null = null;
    let vivo = true, raf = 0, actual = NaN;

    const meta = () => {
      const { top, height } = seccion.getBoundingClientRect();
      const alto = canvas.closest<HTMLElement>("[data-escena]")!.clientHeight;
      return Math.min(PASOS, Math.max(-1, (-top / (height - alto)) * PASOS));
    };
    const marcar = (p: number) => {
      const n = Math.min(PASOS - 1, Math.max(0, Math.floor(p)));
      pasos.forEach((li, i) => li.toggleAttribute("data-activo", i === n));
    };
    const cuadro = () => {
      raf = 0;
      const p = meta();
      marcar(p);
      if (!caso || p === actual) return; // sin cambios no se vuelve a dibujar
      // Lenis ya suaviza la rueda. Esto solo empareja los saltos del teclado y la barra
      actual = Number.isNaN(actual) || Math.abs(p - actual) < 0.002 ? p : actual + (p - actual) * 0.35;
      caso.pintar(actual);
      if (actual !== p) pedir();
    };
    const pedir = () => {
      raf ||= requestAnimationFrame(cuadro);
    };
    const fallar = () => seccion.setAttribute("data-fijo", "");

    const tamano = new ResizeObserver(() => {
      if (!canvas.parentElement!.clientWidth) return; // la versión fija está a la vista
      caso?.medir();
      actual = NaN;
      pedir();
    });
    // Los modelos se piden cuando la sección ya va a entrar
    const cerca = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        cerca.disconnect();
        import("@/lib/caso")
          .then((m) => m.crearCaso(canvas, new URL("../../modelos/caso.bin", import.meta.url).href))
          .then((c) => {
            if (!vivo) return;
            caso = c;
            tamano.observe(canvas.parentElement!);
          })
          .catch(fallar);
      },
      { rootMargin: "100% 0px" },
    );
    cerca.observe(canvas.parentElement!); // no se cruza mientras está oculto
    addEventListener("scroll", pedir, { passive: true });
    canvas.addEventListener("webglcontextlost", fallar);
    pedir();
    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      cerca.disconnect();
      tamano.disconnect();
      removeEventListener("scroll", pedir);
      canvas.removeEventListener("webglcontextlost", fallar);
    };
  }, []);

  return <canvas ref={ref} className="absolute top-1/2 left-1/2 -translate-1/2" />;
}
