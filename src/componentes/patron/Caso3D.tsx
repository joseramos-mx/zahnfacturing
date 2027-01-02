"use client";

import { useEffect, useRef } from "react";

const PASOS = 4;

/** Mueve el caso en 3D con el scroll y marca en la lista el paso que se está viendo. */
export function Caso3D() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const seccion = canvas.closest<HTMLElement>("[data-pasos]")!;
    const pasos = seccion.querySelectorAll<HTMLElement>("[data-paso]"), botones = seccion.querySelectorAll<HTMLElement>("[data-ir]");
    let caso: { medir(): void; pintar(p: number): void } | null = null;
    let vivo = true, raf = 0, actual = NaN, antes = 0;

    const meta = () => {
      const { top, height } = seccion.getBoundingClientRect();
      const alto = canvas.closest<HTMLElement>("[data-escena]")!.clientHeight;
      return Math.min(PASOS, Math.max(-1, (-top / (height - alto)) * PASOS));
    };
    const marcar = (p: number) => {
      const n = Math.min(PASOS - 1, Math.max(0, Math.floor(p)));
      for (const lista of [pasos, botones]) lista.forEach((x, i) => x.toggleAttribute("data-activo", i === n));
    };
    const ir = (e: Event) => {
      const b = (e.target as Element).closest<HTMLElement>("[data-ir]");
      if (!b) return;
      const alto = canvas.closest<HTMLElement>("[data-escena]")!.clientHeight;
      // Llega a donde el paso ya se entiende, no a su primer instante
      const y = seccion.getBoundingClientRect().top + scrollY + ((seccion.offsetHeight - alto) * (+b.dataset.ir! + 0.7)) / PASOS;
      scrollTo({ top: y, behavior: "smooth" });
    };
    const cuadro = (t: number) => {
      raf = 0;
      const dt = Math.min(50, t - antes);
      antes = t;
      const p = meta();
      marcar(p);
      if (!caso || p === actual) return; // sin cambios no se vuelve a dibujar
      // La pieza llega un poco después que el scroll, al mismo ritmo en 60 y en 120 cuadros por segundo
      actual = Number.isNaN(actual) || Math.abs(p - actual) < 0.001 ? p : actual + (p - actual) * (1 - Math.exp(-dt / 160));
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
    seccion.addEventListener("click", ir);
    canvas.addEventListener("webglcontextlost", fallar);
    pedir();
    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      cerca.disconnect();
      tamano.disconnect();
      removeEventListener("scroll", pedir);
      seccion.removeEventListener("click", ir);
      canvas.removeEventListener("webglcontextlost", fallar);
    };
  }, []);

  return <canvas ref={ref} className="absolute top-0 left-0" />;
}
