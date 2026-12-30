// Convierte las imágenes de src/imagenes en dibujos de puntos cuadrados.
// Uso: node scripts/puntos.mjs
import sharp from "sharp";
import { lado } from "../src/lib/puntos.ts";

const DIR = new URL("../src/imagenes/", import.meta.url);
const ruta = (n) => decodeURIComponent(new URL(n, DIR).pathname).replace(/^\/(\w:)/, "$1");

/** Tono de 0 a 255 con más contraste que el original, que es casi todo blanco */
async function tono(entrada, ancho, medio, suave = 0.5) {
  const base = sharp(await sharp(entrada).resize(ancho).blur(suave).png().toBuffer());
  const { data, info } = await base.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const gris = Buffer.alloc(w * h);
  // El rojo separa mejor la cerámica clara de los filos azules
  for (let i = 0; i < w * h; i++) gris[i] = (0.7 * data[i * 4] + 0.3 * data[i * 4 + 1]) * (data[i * 4 + 3] / 255);
  const una = { raw: { width: w, height: h, channels: 1 } };
  const local = await sharp(gris, una).blur(w / 9).toColourspace("b-w").raw().toBuffer();
  const salida = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const g = gris[i] / 255;
    const v = Math.min(1, Math.max(0, medio + (g - local[i] / 255) * 2.3 + (g - 0.8) * 1.3));
    salida.fill(Math.round(v * 255), i * 4, i * 4 + 3);
    salida[i * 4 + 3] = data[i * 4 + 3];
  }
  return { salida, w, h };
}

async function dibujar({ salida, w, h }, columnas, paso) {
  const filas = Math.round((columnas * h) / w);
  const celdas = await sharp(salida, { raw: { width: w, height: h, channels: 4 } }).resize(columnas, filas, { fit: "fill" }).raw().toBuffer();
  const px = Buffer.alloc(columnas * paso * filas * paso * 4);
  for (let y = 0; y < filas; y++)
    for (let x = 0; x < columnas; x++) {
      const i = (y * columnas + x) * 4;
      if (celdas[i + 3] < 128) continue;
      const l = lado(celdas[i] / 255, paso);
      const o = (paso - l) >> 1;
      for (let b = o; b < o + l; b++) px.fill(255, ((y * paso + b) * columnas * paso + x * paso + o) * 4, ((y * paso + b) * columnas * paso + x * paso + o + l) * 4);
    }
  return sharp(px, { raw: { width: columnas * paso, height: filas * paso, channels: 4 } });
}

const corona = await tono(ruta("corona-ceramica.webp"), 360, 0.34, 3);
await sharp(corona.salida, { raw: { width: corona.w, height: corona.h, channels: 4 } }).webp({ quality: 80 }).toFile(ruta("corona-tono.webp"));
await (await dibujar(corona, 112, 12)).webp({ lossless: true }).toFile(ruta("corona-fija.webp"));

for (const n of ["corona", "puente", "carillas", "guarda", "implante"])
  await (await dibujar(await tono(ruta(`${n}.webp`), 320, 0.42), 44, 10)).webp({ lossless: true }).toFile(ruta(`puntos-${n}.webp`));
// El provisional es la misma corona, al revés y con puntos más ligeros
const espejo = await sharp(ruta("corona.webp")).flop().png().toBuffer();
await (await dibujar(await tono(espejo, 320, 0.16), 44, 10)).webp({ lossless: true }).toFile(ruta("puntos-provisional.webp"));
