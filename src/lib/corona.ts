/** Reparte la corona en celdas: puntos de escaneo a la izquierda, cerámica a la derecha. */
export const COLUMNAS = 64;
export const CORTE = 0.46;
const BANDA = 0.42;

export type Punto = { x: number; y: number; radio: number; azul: number; ceramica: boolean };

/** Fracción del ancho desde donde la cerámica ya es continua */
export const solido = (corte: number) => corte + BANDA / 2;

/** `celdas` es RGBA con una celda por píxel. Las medidas salen en celdas. */
export function repartir(celdas: ArrayLike<number>, filas: number, corte: number): Punto[] {
  const puntos: Punto[] = [];
  const inicio = corte - BANDA / 2;
  for (let y = 0; y < filas; y++)
    for (let x = 0; x < COLUMNAS; x++) {
      const i = (y * COLUMNAS + x) * 4;
      const t = ((x + 0.5) / COLUMNAS - inicio) / BANDA;
      // En la orilla solo va cerámica, que la propia imagen recorta
      const orilla = celdas[i + 3] < 110;
      if (!celdas[i + 3] || (orilla && t <= 0)) continue;
      // Una celda más allá del corte, para que no se vea la costura con lo sólido
      if (t >= 1 + 1 / (COLUMNAS * BANDA)) continue;
      const luz = Math.min(1, Math.max(0, (celdas[i] / 255 - 0.58) / 0.4));
      const base = 0.09 + 0.36 * luz * luz;
      const k = Math.min(1, Math.max(0, t));
      puntos.push({ x: x + 0.5, y: y + 0.5, radio: base + (0.74 - base) * k * k, azul: orilla ? 0 : Math.max(0, 1 - k * 2.5), ceramica: t > 0 });
    }
  return puntos;
}
