"use client";

import { useEffect, useRef } from "react";
import { BAYER, GLIFOS } from "@/lib/glifos";
import { BLANCO, componer, TRAMA, type Composicion, type Formato } from "@/lib/patron";

type Props = { composicion: Composicion; formato: Formato; celda: number; semilla: number; rango: [number, number]; color: string };

const PIXEL = 8;
const CUADROS = 12; // 1.2 s en pasos de 100 ms
const RADIO = 3;
const REGRESO = 180;

export function PatronCanvas({ composicion, formato, celda, semilla, rango, color }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [min, max] = rango;

  useEffect(() => {
    const canvas = ref.current!;
    const caja = canvas.parentElement!;
    const fijo = caja.querySelector<SVGElement>("[data-patron-fijo]")!;
    const ctx = canvas.getContext("2d");
    if (!ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const campo = componer(composicion, formato, semilla, [min, max]);
    const { cols, filas, celdas, diente } = campo;
    const formas = GLIFOS.map((g) => ({ d: g.d && new Path2D(g.d), s: g.s && new Path2D(g.s) }));
    // Tramo de filas que ocupa el diente, para construirlo de abajo hacia arriba
    const con = [...Array(filas).keys()].filter((y) => diente.subarray(y * cols, (y + 1) * cols).includes(1));
    const arriba = con[0], abajo = con[con.length - 1];

    let cuadro = 0;
    let desde = 0; // primera columna visible
    let dpr = 1;
    let reloj: ReturnType<typeof setTimeout> | undefined;
    let vuelta: ReturnType<typeof setTimeout> | undefined;
    const vivas = new Map<number, number>(); // celda y momento en que se asienta

    /** Rectángulo ajustado a píxeles reales de la pantalla */
    const rect = (x: number, y: number, w: number, h: number) => {
      const a = Math.round(x * dpr), b = Math.round(y * dpr);
      ctx.fillRect(a, b, Math.round((x + w) * dpr) - a, Math.round((y + h) * dpr) - b);
    };

    function nivel(i: number) {
      const n = celdas[i];
      if (diente[i] && cuadro < CUADROS && n > 0) {
        const banda = Math.floor(((abajo - Math.floor(i / cols)) / (abajo - arriba + 1)) * (CUADROS - 3));
        const etapa = cuadro - banda;
        if (etapa <= 0) return 0;
        if (etapa === 1) return 1;
        if (etapa === 2) return Math.ceil(n / 2);
        return n;
      }
      // Cerca del cursor sube un nivel. Lo vacío se queda vacío.
      if (vivas.has(i) && n > 0 && n !== 10 && n !== 19 && n !== BLANCO) return n + 1;
      return n;
    }

    function pintar(i: number) {
      const x = ((i % cols) - desde) * celda;
      if (x < 0) return;
      const y = Math.floor(i / cols) * celda;
      ctx!.fillStyle = "#000";
      rect(x, y, celda, celda);
      const n = nivel(i);
      if (!n) return;
      ctx!.fillStyle = ctx!.strokeStyle = n === BLANCO ? "#fff" : color;
      if (n === BLANCO) return rect(x, y, PIXEL, PIXEL);
      if (n === 10) return rect(x, y, celda, celda);
      if (n > TRAMA) {
        // El tramado se cuenta en coordenadas del campo para que los parches empaten
        const X = (i % cols) * celda;
        for (let py = 0; py < celda; py += PIXEL)
          for (let px = 0; px < celda; px += PIXEL)
            if (BAYER[(((y + py) / PIXEL) % 8) * 8 + (((X + px) / PIXEL) % 8)] < (n - TRAMA) * 6.4) rect(x + px, y + py, PIXEL, PIXEL);
        return;
      }
      const e = (celda / 24) * dpr;
      ctx!.setTransform(e, 0, 0, e, Math.round(x * dpr), Math.round(y * dpr));
      const f = formas[n - 1];
      if (f.d) ctx!.fill(f.d, "evenodd");
      ctx!.lineWidth = 3;
      if (f.s) ctx!.stroke(f.s);
      ctx!.setTransform(1, 0, 0, 1, 0, 0);
    }

    function todo() {
      const visibles = Math.min(cols, Math.ceil(caja.clientWidth / celda));
      if (!visibles) return; // el otro formato está oculto
      dpr = devicePixelRatio || 1;
      desde = cols - visibles;
      canvas.width = Math.round(visibles * celda * dpr);
      canvas.height = Math.round(filas * celda * dpr);
      canvas.style.width = `${visibles * celda}px`;
      canvas.style.height = `${filas * celda}px`;
      for (let i = 0; i < celdas.length; i++) pintar(i);
      canvas.style.visibility = "visible";
      fijo.style.display = "none";
    }

    function avanzar() {
      cuadro++;
      for (let i = 0; i < celdas.length; i++) if (diente[i]) pintar(i);
      if (cuadro < CUADROS) reloj = setTimeout(avanzar, 100);
    }

    function asentar() {
      vuelta = undefined;
      const ahora = performance.now();
      for (const [i, t] of vivas) if (t <= ahora) { vivas.delete(i); pintar(i); }
      if (vivas.size) vuelta = setTimeout(asentar, 60);
    }

    function mover(e: PointerEvent) {
      if (e.pointerType !== "mouse" || cuadro < CUADROS || !caja.clientWidth) return;
      const r = canvas.getBoundingClientRect();
      const cx = Math.floor((e.clientX - r.left) / celda) + desde;
      const cy = Math.floor((e.clientY - r.top) / celda);
      const hasta = performance.now() + REGRESO;
      for (let y = Math.max(0, cy - RADIO); y <= Math.min(filas - 1, cy + RADIO); y++)
        for (let x = Math.max(desde, cx - RADIO); x <= Math.min(cols - 1, cx + RADIO); x++) {
          const i = y * cols + x;
          const nueva = !vivas.has(i);
          vivas.set(i, hasta);
          if (nueva) pintar(i);
        }
      vuelta ??= setTimeout(asentar, 60);
    }

    todo();
    if (caja.clientWidth) reloj = setTimeout(avanzar, 100);
    else cuadro = CUADROS;
    const medidor = new ResizeObserver(todo);
    medidor.observe(caja);
    if (formato === "escritorio") addEventListener("pointermove", mover, { passive: true });
    return () => {
      clearTimeout(reloj);
      clearTimeout(vuelta);
      medidor.disconnect();
      removeEventListener("pointermove", mover);
      fijo.style.display = "";
    };
  }, [composicion, formato, celda, semilla, min, max, color]);

  return <canvas ref={ref} className="invisible absolute top-0 right-0 max-w-none" />;
}
