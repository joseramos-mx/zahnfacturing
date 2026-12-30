"use client";

import { useEffect, useRef } from "react";
import ceramica from "@/imagenes/corona-ceramica.webp";
import { COLUMNAS, CORTE, repartir, solido } from "@/lib/corona";

const DURACION = 1200;
const INICIO = 1.25; // todo son puntos

/**
 * Al cargar, el escaneo se vuelve cerámica en 1.2 s. Después, con mouse, el
 * corte entre puntos y cerámica sigue al cursor.
 */
export function CoronaEscaneo() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const seccion = canvas.closest("section")!;
    const fijo = canvas.parentElement!.querySelector<HTMLElement>("[data-patron-fijo]")!;
    const ctx = canvas.getContext("2d");
    if (!ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let vivo = true;
    let raf = 0;
    let listo = false;
    let corte = INICIO;
    let meta = CORTE;
    let celdas: Uint8ClampedArray;
    let filas = 0;
    const img = new Image();

    const pintar = () => {
      const { width: w, height: h } = canvas;
      const c = w / COLUMNAS;
      const puntos = repartir(celdas, filas, corte);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#000";
      ctx.beginPath();
      for (const p of puntos)
        if (p.ceramica) {
          ctx.moveTo((p.x + p.radio) * c, p.y * c);
          ctx.arc(p.x * c, p.y * c, p.radio * c, 0, 7);
        }
      ctx.fill();
      ctx.fillRect(solido(corte) * w, 0, w, h);
      ctx.globalCompositeOperation = "source-in";
      ctx.drawImage(img, 0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#0075F4";
      for (const p of puntos)
        if (p.azul > 0) {
          ctx.globalAlpha = p.azul;
          ctx.beginPath();
          ctx.arc(p.x * c, p.y * c, p.radio * c, 0, 7);
          ctx.fill();
        }
    };

    const seguir = () => {
      const d = meta - corte;
      const cerca = Math.abs(d) < 0.002;
      corte = cerca ? meta : corte + d * 0.14;
      pintar();
      raf = cerca ? 0 : requestAnimationFrame(seguir);
    };
    const apuntar = (v: number) => {
      meta = v;
      if (listo) raf ||= requestAnimationFrame(seguir);
    };
    const mover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      apuntar(Math.max(0.12, Math.min(0.95, (e.clientX - r.left) / r.width)));
    };
    const volver = () => apuntar(CORTE);

    img.src = ceramica.src;
    img.decode().then(() => {
      if (!vivo) return;
      canvas.width = innerWidth < 768 ? 768 : 1200;
      canvas.height = Math.round((canvas.width * img.naturalHeight) / img.naturalWidth);
      filas = Math.round((COLUMNAS * img.naturalHeight) / img.naturalWidth);
      const m = document.createElement("canvas");
      m.width = COLUMNAS;
      m.height = filas;
      const x = m.getContext("2d", { willReadFrequently: true })!;
      x.imageSmoothingQuality = "high";
      x.drawImage(img, 0, 0, COLUMNAS, filas);
      celdas = x.getImageData(0, 0, COLUMNAS, filas).data;

      let t0 = 0;
      const construir = (t: number) => {
        t0 ||= t;
        const k = Math.min(1, (t - t0) / DURACION);
        corte = INICIO + (CORTE - INICIO) * (1 - (1 - k) ** 3);
        pintar();
        if (k < 1) raf = requestAnimationFrame(construir);
        else {
          raf = 0;
          listo = true;
          if (meta !== CORTE) apuntar(meta);
        }
      };
      pintar();
      canvas.style.visibility = "visible";
      fijo.style.display = "none";
      raf = requestAnimationFrame(construir);
    }, () => {}); // si no carga queda la imagen fija

    seccion.addEventListener("pointermove", mover, { passive: true });
    seccion.addEventListener("pointerleave", volver);
    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      seccion.removeEventListener("pointermove", mover);
      seccion.removeEventListener("pointerleave", volver);
      canvas.style.visibility = "";
      fijo.style.display = "";
    };
  }, []);

  return <canvas ref={ref} className="invisible absolute inset-0 size-full" />;
}
