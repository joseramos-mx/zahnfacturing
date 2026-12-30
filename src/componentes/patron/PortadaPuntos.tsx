import Image from "next/image";
import type { CSSProperties } from "react";
import fija from "@/imagenes/corona-fija.webp";
import logo from "@/imagenes/zahnfact.svg";
import { BotonPixel } from "./BotonPixel";
import { CoronaPuntos } from "./CoronaPuntos";

export function PortadaPuntos() {
  return (
    <section id="portada" className="border-b border-linea bg-negro font-titular">
      <div className="marco flex flex-col xl:h-[max(620px,100svh-max(7.5rem,11svh))]">
        <header className="flex items-center justify-between px-6 py-5 md:border-b md:border-linea md:px-10">
          <div className="flex items-center gap-4">
            <Image src={logo} alt="RMS Zahnfacturing" unoptimized preload className="h-9 w-auto" />
            <p>Zahnfacturing</p>
          </div>
          <p className="hidden text-secundario md:block">Laboratorio dental digital en Durango</p>
        </header>

        <div className="px-6 pt-8 md:px-10 md:pt-14">
          <h1 className="text-[36px] leading-[1.05] tracking-[-0.03em] text-balance md:text-[56px] xl:texto-portada">
            <span className="xl:block">Escaneamos en tu consultorio</span>{" "}
            <span className="xl:block">y tu corona se hace en Durango</span>
          </h1>
          <div className="mt-4 md:mt-6 xl:flex xl:items-center xl:justify-between">
            <p className="text-secundario">Si tu primer caso no ajusta lo volvemos a hacer sin costo</p>
            <div className="mt-6 flex flex-col gap-3 md:flex-row xl:mt-0">
              <BotonPixel tipo="agendar" lugar="portada" />
              <BotonPixel tipo="mandar" lugar="portada" />
            </div>
          </div>
        </div>

        {/* La corona sigue por debajo de la línea a propósito */}
        <div aria-hidden="true" className="relative mt-10 h-[236px] overflow-hidden md:mt-14 md:h-[480px] xl:mt-10 xl:h-auto xl:min-h-0 xl:flex-1 xl:[container-type:size]">
          <div className="relative mx-auto w-[calc(100%-3rem)] max-w-[672px] xl:w-[max(560px,115cqh*var(--forma))] xl:max-w-none" style={{ aspectRatio: "var(--forma)", "--forma": fija.width / fija.height } as CSSProperties}>
            <Image src={fija} alt="" unoptimized data-patron-fijo className="absolute inset-0 size-full" />
            <CoronaPuntos />
          </div>
        </div>
      </div>
    </section>
  );
}
