import { BotonFijo } from "@/componentes/BotonFijo";
import { Desplazamiento } from "@/componentes/Desplazamiento";
import { Medicion } from "@/componentes/Medicion";
import { ComoFunciona } from "@/componentes/patron/ComoFunciona";
import { PortadaPorcelana } from "@/componentes/patron/PortadaPorcelana";
import { PreciosPuntos } from "@/componentes/patron/PreciosPuntos";

export default function Pagina() {
  return (
    <main>
      <PortadaPorcelana />
      {/* Aquí van las secciones 2 y 3 */}
      <ComoFunciona />
      {/* Aquí va la sección 5 */}
      <PreciosPuntos />
      {/* Aquí van las secciones 7 a 10 */}
      <BotonFijo />
      <Desplazamiento />
      <Medicion />
    </main>
  );
}
