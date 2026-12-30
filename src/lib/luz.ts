/** Ilumina el relieve del diente y lo reduce a tres tintas con tramado de Bayer. */
export const ANCHO = 99;
export const ALTO = 200;
export const LUZ: [number, number] = [-0.55, -0.5];

export const TINTA = { fondo: 0, azul: 1, blanco: 2, negro: 3 } as const;

const BAYER = Uint8Array.from({ length: 64 }, (_, i) => {
  let x = i % 8, y = i >> 3, v = 0;
  for (let b = 0; b < 3; b++) { v = v * 4 + [0, 2, 3, 1][(y & 1) * 2 + (x & 1)]; x >>= 1; y >>= 1; }
  return v;
});

/**
 * `mapa` trae por celda RGBA: normal x, normal y, zona (0 fuera, 128 raíz, 255 corona).
 * `avance` de 0 a 1 construye el diente de abajo hacia arriba, de puntos a sólido.
 */
export function iluminar(mapa: ArrayLike<number>, salida: Uint8Array, [lx, ly]: [number, number], avance = 1) {
  const lz = Math.sqrt(Math.max(0.12, 1 - lx * lx - ly * ly));
  const largo = Math.hypot(lx, ly, lz);
  for (let y = 0; y < ALTO; y++)
    for (let x = 0; x < ANCHO; x++) {
      const i = y * ANCHO + x;
      const zona = mapa[i * 4 + 2];
      if (zona < 64) { salida[i] = TINTA.fondo; continue; }
      const b = (BAYER[(y % 8) * 8 + (x % 8)] + 0.5) / 64;
      const v = y / ALTO;
      // Cuánto del diente existe en esta fila: la raíz se deshace en puntos
      let hay = zona > 200 ? 1 : 1 - Math.max(0, v - 0.7) / 0.18;
      const frente = (avance * 1.35 - (1 - v)) / 0.35;
      hay = Math.min(hay, Math.max(0, frente));
      if (hay <= b) { salida[i] = TINTA.fondo; continue; }
      const nx = mapa[i * 4] / 127.5 - 1, ny = mapa[i * 4 + 1] / 127.5 - 1;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const difusa = Math.max(0, (nx * lx + ny * ly + nz * lz) / largo);
      let t = 0.1 + difusa * 0.95;
      if (zona < 200) t *= 0.72;
      if (t >= 0.55) salida[i] = (t - 0.55) / 0.33 > b ? TINTA.blanco : TINTA.azul;
      else salida[i] = (0.5 - t) / 0.4 > b ? TINTA.negro : TINTA.azul;
    }
}
