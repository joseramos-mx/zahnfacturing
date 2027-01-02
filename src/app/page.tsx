import { BotonFijo } from "@/componentes/BotonFijo";
import { Desplazamiento } from "@/componentes/Desplazamiento";
import { Medicion } from "@/componentes/Medicion";
import { ComoFunciona } from "@/componentes/patron/ComoFunciona";
import { DescargaPrecios } from "@/componentes/patron/DescargaPrecios";
import { Mileo } from "@/componentes/patron/Mileo";
import { PortadaCamino } from "@/componentes/patron/PortadaCamino";

export default function Pagina() {
  return (
    <main>
      <PortadaCamino />
      {/* Aquí van las secciones 2 y 3 */}
      <ComoFunciona />
      {/* Aquí va la sección 5 */}
      <DescargaPrecios />
      {/* Aquí va la sección 7 */}
      <Mileo />
      {/* Aquí van las secciones 9 y 10 */}
      <BotonFijo />
      <Desplazamiento />
      <Medicion />
    </main>
  );
}
