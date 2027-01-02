/* Texturas de grano: node scripts/grano.mjs
   grano.png  cuadro que se repite, puntitos blancos y azules para el cielo
   halo-chico.webp  mancha azul de aerógrafo que se deshace en puntos, va detrás del folleto
   resplandor.webp  luz azul de la orilla izquierda del panel de Mileo, la derecha es la misma volteada */
import sharp from "sharp";

let semilla = 7;
const azar = () => {
  semilla = (semilla + 0x6d2b79f5) | 0;
  let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
async function crear(ancho, alto, punto, guardar) {
  const d = Buffer.alloc(ancho * alto * 4);
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) d.set(punto(x, y), (y * ancho + x) * 4);
  await guardar(sharp(d, { raw: { width: ancho, height: alto, channels: 4 } }));
}
await crear(256, 256, () => {
  const v = azar();
  return v > 0.84 ? [255, 255, 255, 255] : v < 0.1 ? [0, 117, 244, 255] : [0, 0, 0, 0];
}, (s) => s.png({ palette: true, colours: 4 }).toFile("src/imagenes/grano.png"));

const [W, H] = [1100, 600];
await crear(W, H, (x, y) => {
  const r = Math.hypot((x - W / 2) / (W / 2), (y - H / 2) / (H / 2));
  const densidad = Math.max(0, 1 - r) ** 1.35 * 1.5;
  return azar() < densidad ? [0, 117, 244, 255] : [0, 0, 0, 0];
}, (s) => s.webp({ lossless: true, effort: 6 }).toFile("src/imagenes/halo-chico.webp"));

// De negro a azul y de azul a blanco, más claro abajo y pegado a la orilla izquierda
const RAMPA = [[0, 0, 0, 0], [0.4, 0, 50, 130], [0.62, 0, 117, 244], [0.86, 150, 203, 255], [1, 240, 248, 255]];
const tono = (v) => {
  const k = Math.max(1, RAMPA.findIndex(([p]) => p >= v)), a = RAMPA[k - 1], b = RAMPA[k], f = (v - a[0]) / (b[0] - a[0]);
  return [1, 2, 3].map((c) => a[c] + (b[c] - a[c]) * f);
};
const [L, A] = [560, 860];
await crear(L, A, (x, y) => {
  const alto = Math.max(0, (y / A - 0.2) / 0.8), v = alto ** 1.25 * (1 - x / L) ** 1.1 * 1.12;
  const grano = (azar() - 0.5) * 0.5 * Math.min(1, v * 5);
  return [...tono(Math.min(1, Math.max(0, v + grano))), 255];
}, (s) => s.webp({ quality: 55, effort: 6 }).toFile("src/imagenes/resplandor.webp"));
