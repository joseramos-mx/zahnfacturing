// Calcula el relieve del diente desde los trazos del logo. No modifica el logo.
// Uso: node scripts/relieve-diente.mjs
import { readFileSync } from "node:fs";
import sharp from "sharp";
import { ALTO as H, ANCHO as W, LUZ, iluminar } from "../src/lib/luz.ts";

const svg = readFileSync("src/imagenes/zahnfact.svg", "utf8");
const trazo = (x) => {
  const m = svg.match(new RegExp(`matrix\\(1,0,0,1,(${x}[\\d.]*),([\\d.]+)\\)">\\s*<path d="([^"]+)"`));
  if (!m) throw new Error(`No encuentro el trazo ${x} en el logo`);
  return { x: +m[1], y: +m[2], d: m[3] };
};
const corona = trazo("1030.46");
corona.d = "M" + corona.d.split("M")[2];
const [f1, f2, rD, rI] = ["1005.85", "1044.45", "1037.46", "1011.99"].map(trazo);

const pintar = async (p) => {
  const s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 4}" height="${H * 4}" viewBox="1002.2 391.5 45.4 91.7"><path transform="translate(${p.x} ${p.y})" d="${p.d}" fill="#fff"/></svg>`;
  const b = await sharp(await sharp(Buffer.from(s)).flatten({ background: "#000" }).toBuffer()).resize(W, H, { kernel: "cubic", fit: "fill" }).greyscale().raw().toBuffer();
  return Float32Array.from(b, (v) => v / 255);
};
const [C, F1, F2, RD, RI] = await Promise.all([corona, f1, f2, rD, rI].map(pintar));

const cor = C.map((v) => +(v >= 0.5));
const raiz = new Float32Array(W * H);
for (let y = 0; y < H; y++) {
  let a = -1, b = -1;
  for (let x = 0; x < W; x++) { if (a < 0 && RI[y * W + x] > 0.5) a = x; if (RD[y * W + x] > 0.5) b = x; }
  if (a >= 0) for (let x = a; x <= b; x++) raiz[y * W + x] = 1;
}

/** Infla una silueta: Poisson con borde en cero y raíz cuadrada */
function inflar(m, vueltas = 5000) {
  const h = new Float32Array(W * H);
  for (let n = 0; n < vueltas; n++)
    for (let y = 1; y < H - 1; y++)
      for (let x = 1 + ((y + n) & 1); x < W - 1; x += 2) {
        const i = y * W + x;
        if (m[i]) h[i] += 1.85 * ((h[i - 1] + h[i + 1] + h[i - W] + h[i + W] + 1) / 4 - h[i]);
      }
  return h.map((v) => Math.sqrt(Math.max(0, v) * 2));
}
const suavizar = (h, n) => {
  for (; n--; ) { const p = h.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; h[i] = (p[i] * 4 + p[i - 1] + p[i + 1] + p[i - W] + p[i + W]) / 8; } }
  return h;
};
const caras = cor.map((v, i) => +(v && Math.max(F1[i], F2[i]) < 0.35)); // corona partida por las líneas de faceta
const h0 = inflar(cor), h1 = suavizar(inflar(caras), 2), hr = inflar(raiz.map((v, i) => +(v || cor[i])));
const alto = suavizar(cor.map((v, i) => (v ? h0[i] * 0.62 + h1[i] * 0.6 : hr[i] * 0.55)), 2);

const zona = (i) => (cor[i] ? 2 : raiz[i] ? 1 : 0);
const fino = (v) => Math.min(255, Math.round((v + 1) * 127.5 / 4) * 4); // menos tonos, archivo más ligero
const mapa = new Uint8Array(W * H * 4);
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const i = y * W + x, g = (j, k) => {
      const n = Math.min(H - 1, Math.max(0, j)) * W + Math.min(W - 1, Math.max(0, k));
      return zona(n) && zona(n) !== zona(i) ? alto[i] : alto[n]; // corona y raíz no se mezclan
    };
    const dx = (g(y, x + 1) - g(y, x - 1)) / 2, dy = (g(y + 1, x) - g(y - 1, x)) / 2, l = Math.hypot(dx, dy, 1);
    mapa.set([fino(-dx / l), fino(-dy / l), cor[i] ? 255 : raiz[i] ? 128 : 0, 255], i * 4);
  }
const info = await sharp(mapa, { raw: { width: W, height: H, channels: 4 } }).removeAlpha().png({ compressionLevel: 9 }).toFile("src/imagenes/diente-relieve.png");
const t = new Uint8Array(W * H);
iluminar(mapa, t, LUZ);
const rgba = new Uint8Array(W * H * 4);
t.forEach((v, i) => rgba.set([[0, 0, 0, 0], [0, 117, 244, 255], [255, 255, 255, 255], [0, 0, 0, 255]][v], i * 4));
const f = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).png({ palette: true, colours: 4 }).toFile("src/imagenes/diente-fijo.png");
// Orilla del panel: de puntos a sólido en 24 celdas, para repetir a lo largo
const orilla = async (w, h, archivo) => {
  const p = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let a = x % 8, b = y % 8, v = 0;
    for (let n = 0; n < 3; n++) { v = v * 4 + [0, 2, 3, 1][(b & 1) * 2 + (a & 1)]; a >>= 1; b >>= 1; }
    const d = Math.floor((Math.max(w, h) === w ? x : y) / 4 + 1) / 7; // bandas de 4 celdas
    if (d * 64 > v + 0.5) p.set([0, 117, 244, 255], (y * w + x) * 4);
  }
  await sharp(p, { raw: { width: w, height: h, channels: 4 } }).png({ palette: true, colours: 2 }).toFile(archivo);
};
await orilla(24, 8, "src/imagenes/orilla-x.png");
await orilla(8, 24, "src/imagenes/orilla-y.png");
console.log("relieve", info.size, "fijo", f.size);
