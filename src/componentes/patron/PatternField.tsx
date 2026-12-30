import { BAYER, GLIFOS } from "@/lib/glifos";
import { BLANCO, componer, TRAMA, type Composicion, type Formato } from "@/lib/patron";
import { PatronCanvas } from "./PatronCanvas";

type Props = {
  composicion: Composicion;
  formato: Formato;
  /** Lado de la celda en px */
  celda: number;
  semilla?: number;
  /** Primer y último glifo permitidos */
  rango?: [number, number];
  color?: string;
  className?: string;
};

const PIXEL = 8;

/**
 * Campo de patrón anclado a la derecha.
 * El servidor manda el cuadro final en SVG, así que sin JavaScript o con
 * movimiento reducido se ve completo. El canvas solo pone la animación.
 */
export function PatternField({ composicion, formato, celda, semilla = 11, rango = [1, 10], color = "#0075F4", className = "" }: Props) {
  const { cols, filas, celdas } = componer(composicion, formato, semilla, rango);
  const id = `${composicion}-${formato}`;

  // Un solo trazo por nivel, con las celdas seguidas unidas
  const trazos: Record<number, string> = {};
  for (let y = 0; y < filas; y++)
    for (let x = 0; x < cols; ) {
      const n = celdas[y * cols + x];
      let fin = x + 1;
      while (fin < cols && celdas[y * cols + fin] === n) fin++;
      if (n) {
        const w = (fin - x) * celda;
        trazos[n] = (trazos[n] ?? "") + `M${x * celda} ${y * celda}h${w}v${celda}h-${w}z`;
      }
      x = fin;
    }

  const ancho = cols * celda;
  const alto = filas * celda;
  return (
    <div aria-hidden="true" className={`pointer-events-none overflow-hidden ${className}`} style={{ height: alto }}>
      <svg data-patron-fijo width={ancho} height={alto} viewBox={`0 0 ${ancho} ${alto}`} shapeRendering="crispEdges" className="absolute top-0 right-0 max-w-none">
        <defs>
          {Object.keys(trazos).map(Number).filter((n) => n !== 10).map((n) => {
            if (n < 10) {
              const g = GLIFOS[n - 1];
              return (
                <pattern key={n} id={`${id}-${n}`} width={24} height={24} patternUnits="userSpaceOnUse" patternTransform={`scale(${celda / 24})`} shapeRendering="auto">
                  {g.d && <path d={g.d} fill={color} fillRule="evenodd" />}
                  {g.s && <path d={g.s} fill="none" stroke={color} strokeWidth={3} />}
                </pattern>
              );
            }
            if (n === BLANCO) {
              return (
                <pattern key={n} id={`${id}-${n}`} width={celda} height={celda} patternUnits="userSpaceOnUse">
                  <path d={`M0 0h${PIXEL}v${PIXEL}h-${PIXEL}z`} fill="#fff" />
                </pattern>
              );
            }
            const d = BAYER.map((b, i) => (b < (n - TRAMA) * 6.4 ? `M${(i % 8) * PIXEL} ${(i >> 3) * PIXEL}h${PIXEL}v${PIXEL}h-${PIXEL}z` : "")).join("");
            return (
              <pattern key={n} id={`${id}-${n}`} width={PIXEL * 8} height={PIXEL * 8} patternUnits="userSpaceOnUse">
                <path d={d} fill={color} />
              </pattern>
            );
          })}
        </defs>
        {Object.entries(trazos).map(([n, d]) => (
          <path key={n} d={d} fill={n === "10" ? color : `url(#${id}-${n})`} />
        ))}
      </svg>
      <PatronCanvas composicion={composicion} formato={formato} celda={celda} semilla={semilla} rango={rango} color={color} />
    </div>
  );
}
