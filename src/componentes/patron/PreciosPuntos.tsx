import Image from "next/image";
import { IVA, TRABAJOS } from "@/lib/datos";
import { Falta } from "../Falta";
import { BotonPixel } from "./BotonPixel";

export function PreciosPuntos() {
  const conEntrega = TRABAJOS.some((t) => t.entrega);
  return (
    <section aria-labelledby="precios" className="border-b border-linea bg-negro font-titular">
      <div className="marco">
        <h2 id="precios" className="px-6 pt-10 pb-10 text-[32px] leading-[1.05] tracking-[-0.03em] md:px-10 md:py-14 md:text-[48px] xl:texto-seccion">
          Trabajos y precios
        </h2>
        <ul className="grid grid-cols-2 gap-px border-y border-linea bg-linea xl:grid-cols-3">
          {TRABAJOS.map(({ nombre, precio, entrega, puntos }) => (
            <li key={nombre} className="flex flex-col bg-negro px-6 py-8 md:p-10">
              <Image src={puntos} alt="" unoptimized className="size-24 object-contain object-left md:size-44 xl:size-[max(11rem,14vw)]" />
              <h3 className="mt-8 text-secundario md:mt-14">{nombre}</h3>
              <p className="mt-1 text-[24px] leading-[1.15] tracking-[-0.02em] md:text-[32px] xl:texto-paso">{precio ?? "Cotiza tu caso"}</p>
              {entrega && <p className="mt-2 text-secundario">Entrega {entrega}</p>}
            </li>
          ))}
        </ul>
        <div className="px-6 pt-8 pb-32 text-secundario md:flex md:items-center md:justify-between md:px-10 md:py-10">
          <div>
            <p>Precios por unidad para dentistas</p>
            <p className="mt-1">{IVA ?? <>IVA <Falta /></>}</p>
            {!conEntrega && <p className="mt-1">Entrega <Falta /></p>}
          </div>
          <div className="max-md:hidden">
            <BotonPixel tipo="agendar" lugar="precios" />
          </div>
        </div>
      </div>
    </section>
  );
}
