import Image from "next/image";
import logo from "@/imagenes/zahnfact.svg";
import type { Composicion } from "@/lib/patron";
import { BotonPixel } from "./BotonPixel";
import { PatternField } from "./PatternField";

/** Todo mide múltiplos de la celda: 16 px en celular y 24 px en escritorio */
export function PortadaPatron({ composicion }: { composicion: Composicion }) {
  return (
    <section id="portada" className="portada-patron relative overflow-hidden bg-negro font-titular xl:h-[816px]">
      <header className="margen-celda relative z-10 flex h-16 items-center gap-4 xl:h-24 xl:gap-6">
        <Image src={logo} alt="RMS Zahnfacturing" unoptimized preload className="h-8 w-auto xl:h-12" />
        <p className="font-medium">Zahnfacturing</p>
        <p className="hidden font-mono text-[13px] text-secundario md:block xl:ml-6">Laboratorio dental digital</p>
        <p className="hidden font-mono text-[13px] text-secundario md:block">Durango, México</p>
      </header>
      <div className="absolute inset-x-0 top-16 h-px bg-linea xl:top-24" />

      <div className="margen-celda relative z-10 pt-8 xl:w-[720px] xl:pt-[120px]">
        <h1 className="text-[40px] leading-[0.98] font-medium tracking-[-0.03em] text-balance xl:h-72 xl:text-[64px] min-[90rem]:text-[72px]">
          Escaneamos en tu consultorio y tu corona se hace en Durango
        </h1>
        <p className="mt-4 xl:mt-6 xl:h-12">Si tu primer caso no ajusta lo volvemos a hacer sin costo</p>
        <div className="mt-6 flex flex-col gap-2 md:flex-row md:gap-4 xl:mt-0 xl:gap-6">
          <BotonPixel tipo="agendar" lugar="portada" />
          <BotonPixel tipo="mandar" lugar="portada" />
        </div>
      </div>

      <PatternField composicion={composicion} formato="celular" celda={16} className="relative mt-8 xl:hidden" />
      <PatternField composicion={composicion} formato="escritorio" celda={24} className="absolute inset-x-0 top-0 hidden xl:block" />
    </section>
  );
}
