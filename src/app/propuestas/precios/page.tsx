import { PortadaPatron } from "@/componentes/patron/PortadaPatron";
import { PreciosPatron } from "@/componentes/patron/PreciosPatron";

/** Prueba de precios con PixelTransition de React Bits */
export default function Prueba() {
  return (
    <main>
      <PortadaPatron composicion="bloques" />
      <PreciosPatron />
    </main>
  );
}
