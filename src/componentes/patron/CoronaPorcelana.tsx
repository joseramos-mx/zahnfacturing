"use client";

import { useEffect, useRef } from "react";
import type { Huella, Punto } from "@/lib/porcelana";

const ESPERA = 1700; // ms antes de la pasada de entrada
const PASADA = 1700; // ms que tarda en cruzar la corona
const CIERRE = 2400; // ms en que la trama vuelve a cubrir lo descubierto
const ABRE = 180; // ms en que aparece cada huella
const PASO = 0.25; // mm entre huellas
const MAX = 48; // el mismo tope que en porcelana.ts
const COLA = 12; // huellas del final que se van apagando para que no desaparezcan de golpe

const suave = (x: number) => {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
};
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
    // El pincel persigue al cursor en vez de saltar con él
    const cursor = { x: 0, y: 0 }, pincel = { x: 0, y: 0 };
    let encima = false, antes = 0;

    const descubrir = (x: number, y: number, t: number) => {
      const p = corona?.bajoCursor(x, y), u = rastro.at(-1)?.p;
      if (!p) return;
      const d = u ? Math.hypot(p[0] - u[0], p[1] - u[1], p[2] - u[2]) : Infinity;
      if (d < PASO) return;
      // Rellena el camino para que el trazo sea continuo aunque el cursor vaya rápido
      const n = u && d < 5 ? Math.floor(d / PASO) : 1;
      for (let i = 1; i <= n; i++) rastro.push({ p: n > 1 ? (p.map((v, k) => u![k] + ((v - u![k]) * i) / n) as Punto) : p, t });
      rastro.splice(0, rastro.length - MAX);
    };
    const cuadro = (t: number) => {
      raf = 0;
      if (!corona) return;
      t0 ||= t;
      const k = t - t0;
      // Mismo ritmo en pantallas de 60 y de 120 cuadros por segundo
      const dt = Math.min(50, t - antes || 16);
      antes = t;
      const lento = 1 - Math.exp(-dt / 320), agil = 1 - Math.exp(-dt / 110);
      va.x += (meta.x - va.x) * lento;
      va.y += (meta.y - va.y) * lento;
      pincel.x += (cursor.x - pincel.x) * agil;
      pincel.y += (cursor.y - pincel.y) * agil;
      portada.style.setProperty("--px", va.x.toFixed(3));
      const baja = Math.min(1, scrollY / innerHeight);
      corona.mirar(POSE.giro + va.x * 0.16 + baja * 0.5, POSE.altura - va.y * 0.1, POSE.ladeo);
      if (k > ESPERA && k < ESPERA + PASADA) {
        const a = suave((k - ESPERA) / PASADA);
        descubrir(-0.75 + 1.4 * a, 0.42 - 0.3 * Math.sin(a * Math.PI), t);
      }
      const llega = Math.hypot(cursor.x - pincel.x, cursor.y - pincel.y) < 0.002;
      if (encima && !llega) descubrir(pincel.x, pincel.y, t);
      while (rastro.length && t - rastro[0].t > CIERRE) rastro.shift();
      const sobra = MAX - rastro.length;
      corona.pintar(
        rastro.map(({ p, t: n }, i): Huella => [...p, suave((t - n + 16) / ABRE) * suave(1.5 * (1 - (t - n) / CIERRE)) * suave((sobra + i + 1) / COLA)]),
      );
      const quieto = k > ESPERA + PASADA && !rastro.length && llega && Math.hypot(meta.x - va.x, meta.y - va.y) < 0.002;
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
      const dentro = Math.abs(x) < 1 && Math.abs(y) < 1;
      cursor.x = x;
      cursor.y = y;
      if (!encima || e.type === "pointerdown") Object.assign(pincel, cursor);
      if (dentro && (!encima || e.type === "pointerdown")) descubrir(x, y, performance.now());
      encima = dentro;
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
