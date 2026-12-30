// Convierte el diente del logo original en máscaras de celdas para el patrón.
// Uso: node scripts/mascara-diente.mjs   (escribe src/lib/diente.ts, no toca el logo)
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const ALTOS = [38, 42]; // celdas de alto de cada versión
const FINO = 12; // muestras por lado de celda

const svg = readFileSync("src/imagenes/zahnfact.svg", "utf8");
const trazo = (x) => {
  const m = svg.match(new RegExp(`matrix\\(1,0,0,1,(${x}[\\d.]*),([\\d.]+)\\)">\\s*<path d="([^"]+)"`));
  if (!m) throw new Error(`No encuentro el trazo ${x} en el logo`);
  return { x: +m[1], y: +m[2], d: m[3] };
};
const corona = trazo("1030.46");
corona.d = "M" + corona.d.split("M")[2]; // solo el contorno exterior, para que quede rellena
const partes = { corona, faceta1: trazo("1005.85"), faceta2: trazo("1044.45"), raizD: trazo("1037.46"), raizI: trazo("1011.99") };

// Caja del diente en unidades del logo
const CAJA = { x: 1002.4, y: 391.7, w: 45.0, h: 91.4 };

async function pintar(p, w, h, grosor = 0) {
  const s = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${CAJA.x} ${CAJA.y} ${CAJA.w} ${CAJA.h}" preserveAspectRatio="none"><path transform="translate(${p.x} ${p.y})" d="${p.d}" stroke="#fff" stroke-width="${grosor}" fill="#fff"/></svg>`;
  return sharp(Buffer.from(s)).flatten({ background: "#000" }).greyscale().raw().toBuffer();
}

const salida = {};
for (const filas of ALTOS) {
  const cols = Math.round((filas * CAJA.w) / CAJA.h);
  const w = cols * FINO, h = filas * FINO;
  const capa = {};
  for (const [k, p] of Object.entries(partes)) capa[k] = await pintar(p, w, h);
  const cubre = (b, c, f) => {
    let n = 0;
    for (let y = 0; y < FINO; y++) for (let x = 0; x < FINO; x++) n += b[(f * FINO + y) * w + c * FINO + x] > 127;
    return n / FINO ** 2;
  };
  // Zona de raíz: de la orilla izquierda de una línea a la derecha de la otra
  const raiz = Buffer.alloc(w * h);
  for (let y = 0; y < h; y++) {
    let a = -1, b = -1;
    for (let x = 0; x < w; x++) {
      if (a < 0 && capa.raizI[y * w + x] > 127) a = x;
      if (capa.raizD[y * w + x] > 127) b = x;
    }
    if (a >= 0 && b > a) raiz.fill(255, y * w + a, y * w + b + 1);
  }
  const g = [];
  for (let f = 0; f < filas; f++) {
    let r = "";
    for (let c = 0; c < cols; c++) {
      if (cubre(capa.corona, c, f) >= 0.5) r += Math.max(cubre(capa.faceta1, c, f), cubre(capa.faceta2, c, f)) >= 0.4 ? "f" : "c";
      else if (cubre(raiz, c, f) >= 0.5) r += Math.max(cubre(capa.raizI, c, f), cubre(capa.raizD, c, f)) >= 0.4 ? "l" : "r";
      else r += ".";
    }
    g.push(r);
  }
  salida[filas] = g;
  console.log(filas, "x", cols, "\n" + g.join("\n"));
}
writeFileSync(
  "src/lib/diente.ts",
  `// Generado por scripts/mascara-diente.mjs a partir del logo. No editar a mano.\n// c corona, f línea de faceta, r raíz, l orilla de la raíz\nexport const DIENTE: Record<number, string[]> = ${JSON.stringify(salida, null, 2)};\n`,
);
