/** Lado en píxeles del punto cuadrado según su tono (0 a 1), para celdas de `paso` píxeles. */
export const lado = (tono: number, paso: number) => Math.max(1, Math.round(paso * (0.1 + 0.62 * tono)));
