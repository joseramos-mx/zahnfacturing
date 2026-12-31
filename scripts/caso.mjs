// Convierte los STL del caso (src/app/3d models) en src/modelos/caso.bin, ligero para la página.
// Uso: node scripts/caso.mjs
import fs from "node:fs";
import { MeshoptSimplifier } from "meshoptimizer";

const DIR = new URL("../src/app/3d models/", import.meta.url);
const TRIANGULOS = { arcada: 20000, corona: 6000 };
// Posición de la corona sobre el muñón. Sale de hacer coincidir su interior con
// la preparación (0.08 mm de separación promedio). Si cambian los STL hay que recalcularla.
const POSE = {"R":[[0.9998802219641894,0.0013263586410526057,-0.015420197715906607],[-0.0012181474979271133,0.999974584039735,0.0070247698348244675],[0.015429123160946068,-0.007005144346426557,0.9998564247486581]],"t":[1.9020369010598084,4.494873197025147,12.797136957307085]};

function leer(nombre) {
  const b = fs.readFileSync(new URL(nombre, DIR));
  const n = b.readUInt32LE(80);
  const mapa = new Map(), P = [], I = [];
  for (let i = 0; i < n * 3; i++) {
    const o = 96 + 50 * Math.floor(i / 3) + 12 * (i % 3);
    const p = [0, 4, 8].map((k) => b.readFloatLE(o + k));
    const k = p.join();
    if (!mapa.has(k)) mapa.set(k, P.push(p) - 1);
    I.push(mapa.get(k));
  }
  return { P, I };
}

const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unidad = (a) => { const m = Math.hypot(...a) || 1; return a.map((x) => x / m); };

function normales({ P, I }) {
  const N = P.map(() => [0, 0, 0]);
  for (let i = 0; i < I.length; i += 3) {
    const [a, b, c] = [P[I[i]], P[I[i + 1]], P[I[i + 2]]];
    const n = cruz(resta(b, a), resta(c, a));
    for (let j = 0; j < 3; j++) n.forEach((x, k) => (N[I[i + j]][k] += x));
  }
  return N.map(unidad);
}

/** Quita la base lisa del modelo impreso para que quede solo lo que ve el escáner */
function sinBase({ P, I }, orilla) {
  const borde = P.filter((p) => p[2] < 0.01);
  const dist = P.map((p) => Math.sqrt(borde.reduce((m, q) => Math.min(m, (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2), 1e9)));
  // El corte pasa por en medio de los triángulos para que la orilla quede lisa
  const Q = [...P], cortes = new Map(), J = [];
  const cortar = (a, b) => {
    const k = a < b ? `${a},${b}` : `${b},${a}`;
    if (!cortes.has(k)) {
      const t = (orilla - dist[a]) / (dist[b] - dist[a]);
      cortes.set(k, Q.push(P[a].map((x, c) => x + (P[b][c] - x) * t)) - 1);
    }
    return cortes.get(k);
  };
  for (let i = 0; i < I.length; i += 3) {
    const t = I.slice(i, i + 3);
    if (t.every((v) => P[v][2] < 0.01)) continue; // la cara de abajo
    const poligono = [];
    t.forEach((a, n) => {
      const b = t[(n + 1) % 3];
      if (dist[a] > orilla) poligono.push(a);
      if (dist[a] > orilla !== dist[b] > orilla) poligono.push(cortar(a, b));
    });
    for (let n = 2; n < poligono.length; n++) J.push(poligono[0], poligono[n - 1], poligono[n]);
  }
  return { P: Q, I: J };
}

/** Qué tanta luz le llega a cada vértice, de 0 a 1. Es lo que marca surcos y espacios. */
function luzAmbiente({ P, I }, N) {
  const L = 360, total = 72;
  const suma = new Float32Array(P.length), peso = new Float32Array(P.length);
  const z = new Float32Array(L * L);
  const radio = Math.max(...P.map((p) => Math.hypot(...resta(p, P[I[0]]))));
  const e = L / 2 / radio;
  for (let s = 0; s < total; s++) {
    const y = 1 - (1.3 * (s + 0.5)) / total, r = Math.sqrt(1 - y * y), a = s * 2.39996;
    const d = [r * Math.cos(a), r * Math.sin(a), y];
    const u = unidad(cruz(Math.abs(d[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], d)), v = cruz(d, u);
    const Q = P.map((p) => { const q = resta(p, P[I[0]]); return [L / 2 + punto(q, u) * e, L / 2 + punto(q, v) * e, punto(q, d)]; });
    z.fill(-1e9);
    for (let i = 0; i < I.length; i += 3) {
      const [A, B, C] = [Q[I[i]], Q[I[i + 1]], Q[I[i + 2]]];
      const ar = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
      if (!ar) continue;
      for (let py = Math.ceil(Math.min(A[1], B[1], C[1])); py <= Math.max(A[1], B[1], C[1]); py++)
        for (let px = Math.ceil(Math.min(A[0], B[0], C[0])); px <= Math.max(A[0], B[0], C[0]); px++) {
          const m = ((px - A[0]) * (C[1] - A[1]) - (py - A[1]) * (C[0] - A[0])) / ar;
          const n = ((B[0] - A[0]) * (py - A[1]) - (B[1] - A[1]) * (px - A[0])) / ar;
          if (m < 0 || n < 0 || m + n > 1) continue;
          const h = A[2] + m * (B[2] - A[2]) + n * (C[2] - A[2]), k = py * L + px;
          if (h > z[k]) z[k] = h;
        }
    }
    Q.forEach((q, i) => {
      const w = punto(N[i], d);
      if (w <= 0) return;
      peso[i] += w;
      if (z[Math.round(q[1]) * L + Math.round(q[0])] < q[2] + 0.25 + 1.5 / e) suma[i] += w;
    });
  }
  return P.map((_, i) => (peso[i] ? suma[i] / peso[i] : 0));
}

await MeshoptSimplifier.ready;
/** 12 bytes por vértice: posición en micras (int16 x3), luz (int16) y normal (int8 x4) */
function empacar(malla, triangulos) {
  const N = normales(malla), A = luzAmbiente(malla, N);
  const [indices] = MeshoptSimplifier.simplify(new Uint32Array(malla.I), new Float32Array(malla.P.flat()), 3, triangulos * 3, 0.05);
  const nuevo = new Map(), I = new Uint16Array(indices.length);
  indices.forEach((v, i) => { if (!nuevo.has(v)) nuevo.set(v, nuevo.size); I[i] = nuevo.get(v); });
  const V = Buffer.alloc(nuevo.size * 12);
  for (const [v, i] of nuevo) {
    malla.P[v].forEach((x, k) => V.writeInt16LE(Math.round(x * 1000), i * 12 + k * 2));
    V.writeInt16LE(Math.round(A[v] * 32767), i * 12 + 6);
    N[v].forEach((x, k) => V.writeInt8(Math.round(x * 127), i * 12 + 8 + k));
  }
  return { V, I: Buffer.from(I.buffer), n: nuevo.size };
}

const corona = leer("Test_crown_45.stl");

// El margen es la orilla más baja de la corona en cada dirección
const M = 128;
let margen = Array.from({ length: M }, (_, i) => {
  const a = (i / M) * 2 * Math.PI;
  return corona.P.filter((p) => Math.cos(Math.atan2(p[1], p[0]) - a) > Math.cos((1.5 * Math.PI) / M)).reduce((m, p) => (p[2] < m[2] ? p : m));
});
for (let s = 0; s < 3; s++) margen = margen.map((p, i) => p.map((x, k) => (margen[(i + M - 1) % M][k] + 2 * x + margen[(i + 1) % M][k]) / 4));

// Todo queda con el centro de la corona puesta como origen
const girar = (p) => POSE.R.map((r) => punto(r, p));
corona.P = corona.P.map(girar);
margen = margen.map(girar);
const arcada = sinBase(leer("Test_print_model_lower.stl"), 1.9);
arcada.P = arcada.P.map((p) => resta(p, POSE.t));

const a = empacar(arcada, TRIANGULOS.arcada), c = empacar(corona, TRIANGULOS.corona);
const cabeza = Buffer.from(new Uint32Array([a.n, a.I.length / 2, c.n, c.I.length / 2, M]).buffer);
const linea = Buffer.from(new Float32Array(margen.flat()).buffer);
// Los índices van al final porque son los únicos de 2 bytes
const bin = Buffer.concat([cabeza, linea, a.V, c.V, a.I, c.I]);
fs.writeFileSync(new URL("../src/modelos/caso.bin", import.meta.url), bin);
console.log({ arcada: [a.n, a.I.length / 6], corona: [c.n, c.I.length / 6], kb: Math.round(bin.length / 1024) });

// La misma corona con más detalle y sola, para la portada
const g = empacar(corona, 14000);
fs.writeFileSync(new URL("../src/modelos/corona.bin", import.meta.url), Buffer.concat([Buffer.from(new Uint32Array([g.n, g.I.length / 2]).buffer), g.V, g.I]));
console.log({ portada: [g.n, g.I.length / 6], kb: Math.round((g.V.length + g.I.length) / 1024) });

// Puntos altos de la cara oclusal, para elegir los contactos de lib/porcelana.ts
if (process.argv.includes("--contactos")) {
  const altos = corona.P.filter((p) => p[2] > 0.6 && !corona.P.some((q) => q[2] > p[2] && Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.7));
  console.log(altos.map((p) => p.map((x) => +x.toFixed(2))));
}
