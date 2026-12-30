"use client";

import { useEffect, useRef } from "react";
import relieve from "@/imagenes/diente-relieve.png";
import { ALTO, ANCHO, iluminar, LUZ, TINTA } from "@/lib/luz";

const PASOS = 12; // 1.2 s al cargar
const COLOR = new Uint32Array(4);
COLOR[TINTA.azul] = 0xfff47500; // ABGR de #0075F4
COLOR[TINTA.blanco] = 0xffffffff;
COLOR[TINTA.negro] = 0xff000000;

/**
 * Pinta el diente a una celda por píxel y el CSS lo escala sin suavizar.
 * Al cargar se construye de abajo hacia arriba y después la luz sigue al cursor.
 */
export function DienteLuz() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const seccion = canvas.closest("section")!;
    const fijo = canvas.parentElement!.querySelector<HTMLElement>("[data-patron-fijo]")!;
    const ctx = canvas.getContext("2d");
    if (!ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tintas = new Uint8Array(ANCHO * ALTO);
    const imagen = ctx.createImageData(ANCHO, ALTO);
    const pixeles = new Uint32Array(imagen.data.buffer);
    let mapa: Uint8ClampedArray | undefined;
    let vivo = true;
    let reloj: ReturnType<typeof setTimeout> | undefined;
    let raf = 0;
    let listo = false;
    let luz: [number, number] = [...LUZ];
    let meta: [number, number] = [...LUZ];

    const pintar = (avance: number) => {
      iluminar(mapa!, tintas, luz, avance);
      for (let i = 0; i < tintas.length; i++) pixeles[i] = COLOR[tintas[i]];
      ctx.putImageData(imagen, 0, 0);
    };

    const construir = (paso: number) => {
      pintar(paso / PASOS);
      if (paso < PASOS) reloj = setTimeout(construir, 100, paso + 1);
      else listo = true;
    };

    const seguir = () => {
      raf = 0;
      const dx = meta[0] - luz[0], dy = meta[1] - luz[1];
      const cerca = Math.abs(dx) + Math.abs(dy) < 0.01;
      luz = cerca ? meta : [luz[0] + dx * 0.18, luz[1] + dy * 0.18];
      pintar(1);
      if (!cerca) raf = requestAnimationFrame(seguir);
    };
    const apuntar = (x: number, y: number) => {
      if (!listo) return;
      meta = [x, y];
      raf ||= requestAnimationFrame(seguir);
    };
    const mover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      const limite = (v: number) => Math.max(-0.75, Math.min(0.75, v));
      apuntar(limite((e.clientX - r.left - r.width / 2) / r.width), limite((e.clientY - r.top - r.height * 0.35) / (r.height * 0.6)));
    };
    const volver = () => apuntar(...LUZ);

    const img = new Image();
    img.src = relieve.src;
    img.decode().then(() => {
      if (!vivo) return;
      const c = document.createElement("canvas");
      c.width = ANCHO;
      c.height = ALTO;
      const x = c.getContext("2d", { willReadFrequently: true })!;
      x.drawImage(img, 0, 0);
      mapa = x.getImageData(0, 0, ANCHO, ALTO).data;
      construir(1);
      canvas.style.visibility = "visible";
      fijo.style.display = "none";
    }, () => {}); // si no carga queda la imagen fija

    seccion.addEventListener("pointermove", mover, { passive: true });
    seccion.addEventListener("pointerleave", volver);
    return () => {
      vivo = false;
      clearTimeout(reloj);
      cancelAnimationFrame(raf);
      seccion.removeEventListener("pointermove", mover);
      seccion.removeEventListener("pointerleave", volver);
      canvas.style.visibility = "";
      fijo.style.display = "";
    };
  }, []);

  return <canvas ref={ref} width={ANCHO} height={ALTO} className="diente-luz invisible inset-0" />;
}
