"use client";

import { useEffect, useRef } from "react";
import tono from "@/imagenes/corona-tono.webp";
import { lado } from "@/lib/puntos";

const DURACION = 1200;
const ESTELA = 7; // columnas azules detrás del escaneo
const RADIO = 7; // celdas azules alrededor del cursor

/** Al cargar, un escaneo recorre la corona en 1.2 s. Después el cursor enciende los puntos que toca. */
export function CoronaPuntos() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const caja = canvas.parentElement!;
    const fijo = caja.querySelector<HTMLElement>("[data-patron-fijo]")!;
    const ctx = canvas.getContext("2d");
    if (!ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let vivo = true;
    let raf = 0;
    let columnas = 0, filas = 0, paso = 0;
    let celdas: Uint8ClampedArray;
    let frente = 0; // columna hasta donde llegó el escaneo
    let cursor: [number, number] | null = null;
    const img = new Image();

    const medir = () => {
      const ancho = caja.clientWidth;
      const dpr = Math.min(2, devicePixelRatio || 1);
      columnas = ancho < 480 ? 76 : Math.max(112, Math.round(ancho / 5));
      paso = Math.max(2, Math.floor((ancho * dpr) / columnas));
      filas = Math.round((columnas * img.naturalHeight) / img.naturalWidth);
      canvas.width = columnas * paso;
      canvas.height = filas * paso;
      canvas.style.width = `${canvas.width / dpr}px`;
      const m = document.createElement("canvas");
      m.width = columnas;
      m.height = filas;
      const x = m.getContext("2d", { willReadFrequently: true })!;
      x.imageSmoothingQuality = "high";
      x.drawImage(img, 0, 0, columnas, filas);
      celdas = x.getImageData(0, 0, columnas, filas).data;
    };

    const pintar = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const azul of [false, true]) {
        ctx.fillStyle = azul ? "#0075F4" : "#fff";
        for (let y = 0; y < filas; y++)
          for (let x = 0; x < columnas; x++) {
            const i = (y * columnas + x) * 4;
            if (celdas[i + 3] < 128) continue;
            const falta = x > frente;
            const toca = cursor && Math.hypot(x - cursor[0], y - cursor[1]) < RADIO;
            if ((falta || x > frente - ESTELA || !!toca) !== azul) continue;
            const l = lado(falta ? 0 : celdas[i] / 255, paso);
            const o = (paso - l) >> 1;
            ctx.fillRect(x * paso + o, y * paso + o, l, l);
          }
      }
    };
    const pedir = () => {
      raf ||= requestAnimationFrame(() => {
        raf = 0;
        pintar();
      });
    };

    const mover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || frente !== Infinity) return;
      const r = canvas.getBoundingClientRect();
      cursor = [((e.clientX - r.left) / r.width) * columnas, ((e.clientY - r.top) / r.height) * filas];
      pedir();
    };
    const salir = () => {
      cursor = null;
      if (frente === Infinity) pedir();
    };

    let ancho = 0;
    const observador = new ResizeObserver(() => {
      if (caja.clientWidth === ancho) return;
      ancho = caja.clientWidth;
      medir();
      pintar();
    });

    img.src = tono.src;
    img.decode().then(() => {
      if (!vivo) return;
      observador.observe(caja);
      ancho = caja.clientWidth;
      medir();
      pintar();
      canvas.style.visibility = "visible";
      fijo.style.display = "none";
      let t0 = 0;
      const escanear = (t: number) => {
        t0 ||= t;
        const k = (t - t0) / DURACION;
        frente = k < 1 ? k * (columnas + ESTELA) : Infinity;
        pintar();
        raf = k < 1 ? requestAnimationFrame(escanear) : 0;
      };
      raf = requestAnimationFrame(escanear);
    }, () => {}); // si no carga queda la imagen fija

    caja.addEventListener("pointermove", mover, { passive: true });
    caja.addEventListener("pointerleave", salir);
    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      observador.disconnect();
      caja.removeEventListener("pointermove", mover);
      caja.removeEventListener("pointerleave", salir);
      canvas.style.visibility = "";
      fijo.style.display = "";
    };
  }, []);

  return <canvas ref={ref} className="invisible absolute top-0 left-1/2 -translate-x-1/2" />;
}
