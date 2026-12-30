import { DIENTE } from "./diente";

/**
 * Cada celda guarda un solo número:
 *   0 vacía, 1 a 10 glifo, 11 a 19 tramado de Bayer con tono 1 a 9, 20 píxel blanco
 */
export type Campo = { cols: number; filas: number; celdas: Uint8Array; diente: Uint8Array };
export const BLANCO = 20;
export const TRAMA = 10;

const NIVELES = 10;

/** Azar con semilla: mismo resultado en el servidor y en el navegador */
function azar(x: number, y: number, semilla: number) {
  let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263) ^ Math.imul(semilla, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Ruido de baja frecuencia, de 0 a 1 */
function ruido(x: number, y: number, escala: number, semilla: number) {
  const px = x / escala, py = y / escala;
  const x0 = Math.floor(px), y0 = Math.floor(py);
  const s = (t: number) => t * t * (3 - 2 * t);
  const u = s(px - x0), v = s(py - y0);
  const a = azar(x0, y0, semilla), b = azar(x0 + 1, y0, semilla);
  const c = azar(x0, y0 + 1, semilla), d = azar(x0 + 1, y0 + 1, semilla);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

type Lienzo = ReturnType<typeof lienzo>;

function lienzo(cols: number, filas: number, semilla: number, [min, max]: [number, number]) {
  const celdas = new Uint8Array(cols * filas);
  const diente = new Uint8Array(cols * filas);
  const dentro = (x: number, y: number) => x >= 0 && y >= 0 && x < cols && y < filas;
  /** Densidad de 0 a 1 cuantizada en diez niveles */
  const glifo = (x: number, y: number, densidad: number) => {
    if (!dentro(x, y)) return;
    const n = Math.min(NIVELES, Math.ceil(densidad * NIVELES));
    celdas[y * cols + x] = n <= 0 ? 0 : Math.max(min, Math.min(max, n));
  };
  const trama = (x: number, y: number, tono: number) => {
    if (dentro(x, y)) celdas[y * cols + x] = tono > 0 ? TRAMA + Math.min(9, Math.round(tono)) : 0;
  };
  return {
    cols, filas, semilla, celdas, diente, dentro, glifo, trama,
    vacia: (x: number, y: number) => dentro(x, y) && celdas[y * cols + x] === 0 && !diente[y * cols + x],
    blanco: (x: number, y: number) => { if (dentro(x, y)) celdas[y * cols + x] = BLANCO; },
    marcar: (x: number, y: number) => { if (dentro(x, y)) diente[y * cols + x] = 1; },
  };
}

/** Bloque sólido con orillas en escalera. Cada par es [inicio, fin) de una fila. */
function bloque(l: Lienzo, x: number, y: number, filas: [number, number][]) {
  filas.forEach(([a, b], f) => { for (let c = a; c < b; c++) l.glifo(x + c, y + f, 1); });
}

/** Parche rectangular de tramado con un solo tono y borde abrupto */
function parche(l: Lienzo, x: number, y: number, w: number, h: number, tono: number) {
  for (let f = 0; f < h; f++) for (let c = 0; c < w; c++) l.trama(x + c, y + f, tono);
}

/** Racimo de glifos: renglones y columnas que se leen como un mapa */
function racimo(l: Lienzo, x: number, y: number, w: number, h: number, min: number, max: number, lleno: number) {
  for (let f = 0; f < h; f++)
    for (let c = 0; c < w; c++) {
      const X = x + c, Y = y + f;
      if (!l.vacia(X, Y)) continue;
      const n = ruido(X, Y, 4, l.semilla);
      if (n > lleno) continue;
      l.glifo(X, Y, (min + ((lleno - n) / lleno) * (max - min)) / NIVELES);
    }
}

/**
 * El diente. Corona sólida arriba, glifos en medio, puntos abajo.
 * `foso` deja celdas vacías alrededor para separarlo de un bloque azul.
 */
function diente(l: Lienzo, x: number, y: number, alto: number, o: { solido: number; foso?: number }) {
  const m = DIENTE[alto];
  const en = (c: number, f: number) => m[f]?.[c] ?? ".";
  const foso = o.foso ?? 0;
  for (let f = -foso; f < alto + foso; f++)
    for (let c = -foso; c < m[0].length + foso; c++) {
      if (en(c, f) !== ".") continue;
      let cerca = false;
      for (let j = -foso; j <= foso; j++) for (let i = -foso; i <= foso; i++) cerca ||= en(c + i, f + j) !== ".";
      if (cerca) l.glifo(x + c, y + f, 0);
    }
  const finCorona = m.findLastIndex((r) => /[cf]/.test(r));
  for (let f = 0; f < alto; f++)
    for (let c = 0; c < m[0].length; c++) {
      const t = en(c, f);
      if (t === ".") continue;
      const X = x + c, Y = y + f;
      l.marcar(X, Y);
      // Los cambios van por bloques de 3 columnas para que la orilla salga escalonada
      const salto = Math.floor(azar(Math.floor(c / 3), 7, l.semilla) * 5) - 2;
      if (t === "c" || t === "f") {
        const inicio = o.solido * alto + salto;
        if (t === "f") { l.glifo(X, Y, f < inicio ? 0 : 0.1); continue; }
        if (f < inicio) { l.glifo(X, Y, 1); continue; }
        const avance = (f - inicio) / (finCorona + 1 - inicio);
        const orilla = en(c - 1, f) === "." || en(c + 1, f) === ".";
        const nivel = 9 - Math.floor(avance * 3) - (azar(X, Math.floor(Y / 2), l.semilla) > 0.7 ? 1 : 0);
        l.glifo(X, Y, (orilla ? 9 : nivel) / NIVELES);
        continue;
      }
      const avance = (f - finCorona) / (alto - finCorona);
      const nivel = Math.max(1, 5 - Math.floor(avance * 5));
      if (t === "l") { l.glifo(X, Y, Math.min(9, nivel + 3) / NIVELES); continue; }
      l.glifo(X, Y, azar(X, Y, l.semilla) < 0.25 + avance * 0.4 ? 0 : nivel / NIVELES);
    }
}

/** Banda de tramado que se disuelve hacia abajo en parches de distinta densidad */
function banda(l: Lienzo, y: number, tonos: number[], ancho: number) {
  tonos.forEach((tono, f) => {
    for (let c = 0; c < l.cols; c++) {
      if (!l.vacia(c, y + f)) continue;
      const p = azar(Math.floor((c + f * 2) / ancho), f, l.semilla);
      l.trama(c, y + f, p < 0.22 ? 0 : p > 0.8 ? tono + 2 : tono);
    }
  });
}

type Comp = (l: Lienzo) => void;

/**
 * Las coordenadas cuentan desde la derecha: d(0) es la última columna.
 * Así la composición queda igual en cualquier ancho de pantalla.
 */
const escritorio: Record<string, Comp> = {
  diente(l) {
    const d = (n: number) => l.cols - 1 - n;
    diente(l, d(17), -2, 38, { solido: 0.42 });
    bloque(l, d(28), 17, [[6, 11], [3, 11], [3, 11], [0, 11], [0, 10], [0, 11], [2, 12], [2, 12], [5, 12], [5, 12], [8, 12]]);
    racimo(l, d(26), 8, 8, 9, 1, 5, 0.5);
    racimo(l, d(29), 28, 11, 3, 1, 4, 0.55);
    banda(l, 30, [3, 2, 1, 1], 4);
    for (const [x, y] of [[24, 15], [19, 7], [28, 26]]) l.blanco(d(x), y);
  },
  bloques(l) {
    const d = (n: number) => l.cols - 1 - n;
    const izq = [7, 7, 7, 7, 7, 3, 3, 3, 3, 3, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 5, 5, 5, 8, 8, 11, 11, 14];
    bloque(l, d(27), 0, izq.map((a) => [a, 28]));
    diente(l, d(22), -1, 38, { solido: 0.46, foso: 1 });
    racimo(l, d(27), 22, 9, 7, 1, 5, 0.6);
    banda(l, 30, [4, 2, 1, 1], 6);
    for (const [x, y] of [[25, 9], [26, 20]]) l.blanco(d(x), y);
  },
  tramado(l) {
    const d = (n: number) => l.cols - 1 - n;
    parche(l, d(26), 4, 5, 3, 1);
    parche(l, d(26), 7, 7, 4, 2);
    parche(l, d(25), 11, 7, 7, 4);
    parche(l, d(27), 14, 2, 8, 3);
    parche(l, d(22), 18, 4, 6, 6);
    parche(l, d(26), 24, 5, 5, 1);
    parche(l, d(5), 0, 6, 8, 3);
    parche(l, d(3), 8, 4, 9, 1);
    parche(l, d(4), 17, 5, 13, 5);
    bloque(l, d(27), 20, [[3, 7], [0, 7], [0, 7], [0, 10], [2, 10], [2, 10], [5, 10]]);
    diente(l, d(20), -2, 38, { solido: 0.44, foso: 1 });
    banda(l, 29, [6, 4, 3, 1, 1], 5);
    for (const [x, y] of [[24, 4], [2, 12]]) l.blanco(d(x), y);
  },
};

const celular: Record<string, Comp> = {
  diente(l) {
    const d = (n: number) => l.cols - 1 - n;
    diente(l, d(18), 1, 42, { solido: 0.42 });
    bloque(l, d(24), 20, [[3, 5], [0, 5], [0, 6], [0, 6], [0, 6], [0, 7], [0, 7], [2, 7], [4, 7]]);
    racimo(l, d(23), 6, 7, 12, 1, 5, 0.5);
    banda(l, 33, [3, 2, 1, 1], 4);
    for (const [x, y] of [[20, 5], [21, 18]]) l.blanco(d(x), y);
  },
  bloques(l) {
    const d = (n: number) => l.cols - 1 - n;
    const izq = [14, 14, 14, 14, 14, 14, 14, 14, 5, 5, 5, 5, 3, 3, 3, 3, 0, 0, 0, 0, 0, 3, 3];
    bloque(l, d(24), 0, izq.map((a) => [a, 25]));
    diente(l, d(18), 1, 42, { solido: 0.46, foso: 1 });
    racimo(l, d(24), 25, 5, 5, 1, 4, 0.5);
    banda(l, 34, [3, 1, 1], 6);
    l.blanco(d(21), 9);
  },
  tramado(l) {
    const d = (n: number) => l.cols - 1 - n;
    parche(l, d(24), 3, 5, 4, 1);
    parche(l, d(24), 7, 7, 4, 3);
    parche(l, d(21), 11, 4, 5, 5);
    parche(l, d(5), 0, 6, 9, 3);
    bloque(l, d(24), 21, [[2, 5], [0, 5], [0, 5], [0, 5], [2, 5]]);
    diente(l, d(18), 1, 42, { solido: 0.44, foso: 1 });
    banda(l, 34, [4, 2, 1], 5);
    l.blanco(d(19), 5);
  },
};

export type Composicion = "diente" | "bloques" | "tramado";
export type Formato = "escritorio" | "celular";

/** Tamaño del campo en celdas. Lo que sobra a la izquierda se recorta. */
export const MEDIDAS: Record<Formato, { cols: number; filas: number }> = {
  escritorio: { cols: 107, filas: 34 },
  celular: { cols: 80, filas: 37 },
};

export function componer(c: Composicion, formato: Formato, semilla: number, rango: [number, number]): Campo {
  const { cols, filas } = MEDIDAS[formato];
  const l = lienzo(cols, filas, semilla, rango);
  (formato === "escritorio" ? escritorio : celular)[c](l);
  return { cols, filas, celdas: l.celdas, diente: l.diente };
}
