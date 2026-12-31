"use client";

import { useEffect, useRef } from "react";
import type { Huella, Punto } from "@/lib/porcelana";

const ESPERA = 500; // ms antes de la pasada de entrada
const PASADA = 1200; // ms que tarda en cruzar la corona
const CIERRE = 3000; // ms en que la trama vuelve a cubrir lo descubierto
const POSE = { giro: 0.5, altura: 1.14, ladeo: -0.34 };

/** Toma el lugar de la imagen fija. Al entrar se descubre una franja sola y después lo hace el cursor o el dedo. */
export function CoronaPorcelana() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const caja = canvas.parentElement!;
    const portada = canvas.closest<HTMLElement>("section")!;
    const fijo = caja.querySelector<HTMLElement>("img")!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let vivo = true, raf = 0, t0 = 0;
    let corona: Awaited<ReturnType<typeof import("@/lib/porcelana").crearCorona>> | null = null;
    const rastro: { p: Punto; t: number }[] = [];
    const meta = { x: 0, y: 0 }, va = { x: 0, y: 0 };

    const descubrir = (x: number, y: number, t: number) => {
      const p = corona?.bajoCursor(x, y), u = rastro.at(-1)?.p;
      if (p && (!u || Math.hypot(p[0] - u[0], p[1] - u[1], p[2] - u[2]) > 0.4)) rastro.push({ p, t });
      if (rastro.length > 32) rastro.shift();
    };
    const cuadro = (t: number) => {
      raf = 0;
      if (!corona) return;
      t0 ||= t;
      const k = t - t0;
      va.x += (meta.x - va.x) * 0.08;
      va.y += (meta.y - va.y) * 0.08;
      const baja = Math.min(1, scrollY / innerHeight);
      corona.mirar(POSE.giro + va.x * 0.16 + baja * 0.5, POSE.altura - va.y * 0.1, POSE.ladeo);
      if (k > ESPERA && k < ESPERA + PASADA) {
        const a = (k - ESPERA) / PASADA;
        descubrir(-0.75 + 1.4 * a, 0.42 - 0.3 * Math.sin(a * Math.PI), t);
      }
      while (rastro.length && t - rastro[0].t > CIERRE) rastro.shift();
      corona.pintar(rastro.map(({ p, t: n }): Huella => [...p, Math.min(1, 2 * (1 - (t - n) / CIERRE))]));
      const quieto = k > ESPERA + PASADA && !rastro.length && Math.hypot(meta.x - va.x, meta.y - va.y) < 0.002;
      if (!quieto) pedir();
    };
    const pedir = () => {
      raf ||= requestAnimationFrame(cuadro);
    };

    const mover = (e: PointerEvent) => {
      if (!corona) return;
      const s = portada.getBoundingClientRect(), r = canvas.getBoundingClientRect();
      if (e.pointerType === "mouse") {
        meta.x = ((e.clientX - s.left) / s.width) * 2 - 1;
        meta.y = 1 - ((e.clientY - s.top) / s.height) * 2;
      }
      const x = ((e.clientX - r.left) / r.width) * 2 - 1, y = 1 - ((e.clientY - r.top) / r.height) * 2;
      if (Math.abs(x) < 1 && Math.abs(y) < 1) descubrir(x, y, performance.now());
      pedir();
    };
    const fallar = () => {
      corona = null;
      canvas.style.visibility = "";
      fijo.style.display = "";
    };
    const tamano = new ResizeObserver(() => {
      corona?.medir();
      pedir();
    });

    import("@/lib/porcelana")
      .then((m) => m.crearCorona(canvas, new URL("../../modelos/corona.bin", import.meta.url).href))
      .then((c) => {
        if (!vivo) return;
        corona = c;
        corona.medir();
        cuadro(performance.now());
        canvas.style.visibility = "visible";
        fijo.style.display = "none";
        tamano.observe(caja);
      })
      .catch(fallar);
    portada.addEventListener("pointermove", mover, { passive: true });
    portada.addEventListener("pointerdown", mover, { passive: true });
    addEventListener("scroll", pedir, { passive: true });
    canvas.addEventListener("webglcontextlost", fallar);
    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      tamano.disconnect();
      portada.removeEventListener("pointermove", mover);
      portada.removeEventListener("pointerdown", mover);
      removeEventListener("scroll", pedir);
      canvas.removeEventListener("webglcontextlost", fallar);
      canvas.style.visibility = "";
      fijo.style.display = "";
    };
  }, []);

  return <canvas ref={ref} className="invisible absolute top-0 left-0" />;
}
