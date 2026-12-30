// Prepara la corona de la portada a partir de src/imagenes/corona.webp:
// quita el neón, el destello y la base azul, y guarda el cuadro final fijo.
// Uso: node scripts/corona-portada.mjs
import sharp from "sharp";
import { COLUMNAS, CORTE, repartir, solido } from "../src/lib/corona.ts";

const DIR = new URL("../src/imagenes/", import.meta.url);
const ruta = (n) => decodeURIComponent(new URL(n, DIR).pathname).replace(/^\/(\w:)/, "$1");
const ANCHO = 1200;

const { data, info } = await sharp(ruta("corona.webp")).trim().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;

// Abrir la silueta (erosión y dilatación) borra los rayos del destello
const filtrar = (a, r, f) => {
  const pasar = (o, dx, dy) => o.map((_, i) => {
    const x = i % w, y = (i / w) | 0;
    let v = o[i];
    for (let k = -r; k <= r; k++) {
      const X = x + k * dx, Y = y + k * dy;
      v = f(v, X < 0 || Y < 0 || X >= w || Y >= h ? 0 : o[Y * w + X]);
    }
    return v;
  });
  return pasar(pasar(a, 1, 0), 0, 1);
};
let silueta = Uint8Array.from({ length: w * h }, (_, i) => (data[i * 4 + 3] > 200 ? 255 : 0));
silueta = filtrar(filtrar(silueta, 7, Math.min), 6, Math.max);

// El centro del destello se rellena con la mediana de alrededor
const BRILLO = { x: 499, y: 127, ancho: 11, arriba: 20, abajo: 30 };
const limpia = await sharp(data, { raw: { width: w, height: h, channels: 4 } }).removeAlpha().median(31).blur(3).raw().toBuffer();
// y la punta que dejaba en la orilla se corta con una recta
for (let x = 488; x <= 520; x++) for (let y = 0; y < 120 + (x - 488) * 0.6; y++) silueta[y * w + x] = 0;
const rgb = Buffer.alloc(w * h * 3);
for (let i = 0; i < w * h; i++) {
  const dx = ((i % w) - BRILLO.x) / BRILLO.ancho, dy = ((i / w) | 0) - BRILLO.y;
  const d = Math.hypot(dx, dy / (dy < 0 ? BRILLO.arriba : BRILLO.abajo));
  const tapa = Math.min(1, Math.max(0, (1 - d) * 2.5));
  const [r, g, b] = [0, 1, 2].map((k) => data[i * 4 + k] * (1 - tapa) + limpia[i * 3 + k] * tapa);
  const neon = Math.min(1, Math.max(0, (b - r - 8) / 70));
  const luz = (0.45 * r + 0.4 * g + 0.15 * b) * (1 - 0.12 * neon);
  rgb[i * 3] = r + (luz - r) * neon;
  rgb[i * 3 + 1] = g + (luz * 1.01 - g) * neon;
  rgb[i * 3 + 2] = b + (Math.min(255, luz * 1.04) - b) * neon;
}
const alto = Math.round((ANCHO * h) / w);
const visible = Math.round(alto * 0.77); // la base azul queda fuera
const color = await sharp(rgb, { raw: { width: w, height: h, channels: 3 } }).resize(ANCHO, alto).png().toBuffer();
const alfa = await sharp(Buffer.from(silueta), { raw: { width: w, height: h, channels: 1 } }).blur(3).resize(ANCHO, alto).linear(4, -440).toColourspace("b-w").raw().toBuffer();
const corona = await sharp(await sharp(color).joinChannel(alfa, { raw: { width: ANCHO, height: alto, channels: 1 } }).png().toBuffer())
  .extract({ left: 0, top: 0, width: ANCHO, height: visible }).png().toBuffer();
await sharp(corona).webp({ quality: 82 }).toFile(ruta("corona-ceramica.webp"));

const filas = Math.round((COLUMNAS * visible) / ANCHO);
const celdas = await sharp(corona).resize(COLUMNAS, filas, { fit: "fill" }).raw().toBuffer();
const c = ANCHO / COLUMNAS;
const puntos = repartir(celdas, filas, CORTE);
const circulo = (p, extra) => `<circle cx="${p.x * c}" cy="${p.y * c}" r="${p.radio * c}" ${extra}/>`;
const svg = (s) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${ANCHO}" height="${visible}">${s}</svg>`);
const mascara = svg(`<rect x="${solido(CORTE) * ANCHO}" width="${ANCHO}" height="${visible}"/>` + puntos.filter((p) => p.ceramica).map((p) => circulo(p, "")).join(""));
const azules = svg(puntos.filter((p) => p.azul > 0).map((p) => circulo(p, `fill="#0075F4" fill-opacity="${p.azul}"`)).join(""));
const recortada = await sharp(corona).composite([{ input: mascara, blend: "dest-in" }]).png().toBuffer();
await sharp(recortada).composite([{ input: azules }]).webp({ quality: 60, alphaQuality: 60 }).toFile(ruta("corona-fija.webp"));
console.log(ANCHO, visible, filas);
