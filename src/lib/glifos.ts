/**
 * Diez glifos en caja de 24 x 24, trazo de 3, de ligero a pesado.
 * `d` va con relleno (regla evenodd) y `s` con trazo.
 */
export type Glifo = { nombre: string; d?: string; s?: string };

export const GLIFOS: Glifo[] = [
  { nombre: "Punto", d: "M9 9h6v6h-6z" },
  { nombre: "Cuatro puntos", d: "M5 5h4v4h-4zM15 5h4v4h-4zM5 15h4v4h-4zM15 15h4v4h-4z" },
  { nombre: "Diagonal corta", s: "M4 20L20 4" },
  { nombre: "Cruz delgada", s: "M12 3V21M3 12H21" },
  { nombre: "Cruz gruesa", d: "M9 4h6v5h5v6h-5v5h-6v-5h-5v-6h5z" },
  { nombre: "Anillo", s: "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0z" },
  { nombre: "Implante visto desde arriba", s: "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0z", d: "M9 9h6v6h-6z" },
  { nombre: "Disco de fresado", d: "M3 3h18v18h-18zM7 12a5 5 0 1 0 10 0a5 5 0 1 0 -10 0z" },
  { nombre: "Contacto oclusal", d: "M0 0h12v12h-12zM12 12h12v12h-12z" },
  { nombre: "Bloque", d: "M0 0h24v24h-24z" },
];

/** Matriz de Bayer de 8 x 8 */
export const BAYER = Array.from({ length: 64 }, (_, i) => {
  let x = i % 8;
  let y = i >> 3;
  let v = 0;
  for (let b = 0; b < 3; b++) {
    v = v * 4 + [0, 2, 3, 1][(y & 1) * 2 + (x & 1)];
    x >>= 1;
    y >>= 1;
  }
  return v;
});
