import Image from "next/image";
import fijo from "@/imagenes/diente-fijo.png";
import logo from "@/imagenes/zahnfact.svg";
import { BotonPixel } from "./BotonPixel";
import { DienteLuz } from "./DienteLuz";

export function PortadaLuz() {
  return (
    <section id="portada" className="relative flex flex-col bg-negro font-titular xl:h-[clamp(620px,100svh-7.5rem,960px)]">
      <header className="flex items-center gap-4 px-6 py-4 xl:gap-6 xl:px-12 xl:py-8">
        <Image src={logo} alt="RMS Zahnfacturing" unoptimized preload className="h-8 w-auto xl:h-12" />
        <p className="font-medium">Zahnfacturing</p>
        <p className="hidden font-mono text-[13px] text-secundario md:block xl:ml-6">
          Laboratorio dental digital
          <span className="block">Durango, México</span>
        </p>
      </header>

      <div className="px-6 pt-8 pb-10 xl:mt-auto xl:w-1/2 xl:px-12 xl:pt-0 xl:pb-12">
        <h1 className="text-[40px] leading-[0.98] font-medium tracking-[-0.03em] text-balance md:text-[64px] min-[90rem]:text-[80px] min-[112rem]:text-[104px]">
          Escaneamos en tu consultorio y tu corona se hace en Durango
        </h1>
        <p className="mt-4 xl:mt-8">Si tu primer caso no ajusta lo volvemos a hacer sin costo</p>
        <div className="mt-6 flex flex-col gap-2 md:flex-row md:gap-4">
          <BotonPixel tipo="agendar" lugar="portada" />
          <BotonPixel tipo="mandar" lugar="portada" />
        </div>
      </div>

      <div aria-hidden="true" className="panel-luz relative h-[480px] overflow-hidden md:h-[640px] xl:absolute xl:inset-y-0 xl:right-0 xl:h-auto xl:w-1/2">
        <div className="absolute top-14 left-1/2 h-0 w-[calc(99*var(--celda))] -translate-x-1/2 md:top-20 xl:top-6 xl:left-[56%]">
          <Image src={fijo} alt="" unoptimized data-patron-fijo className="diente-luz inset-0" />
          <DienteLuz />
        </div>
      </div>
    </section>
  );
}
