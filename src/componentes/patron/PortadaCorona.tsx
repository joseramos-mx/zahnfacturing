import Image from "next/image";
import fija from "@/imagenes/corona-fija.webp";
import logo from "@/imagenes/zahnfact.svg";
import { BotonPixel } from "./BotonPixel";
import { CoronaEscaneo } from "./CoronaEscaneo";

export function PortadaCorona() {
  return (
    <section
      id="portada"
      className="relative flex flex-col overflow-hidden border-b border-linea bg-negro font-titular xl:h-[clamp(620px,100svh-7.5rem,1060px)]"
    >
      <header className="flex items-center gap-4 px-6 py-4 xl:px-12 xl:py-8">
        <Image src={logo} alt="RMS Zahnfacturing" unoptimized preload className="h-8 w-auto xl:h-12" />
        <p className="font-medium">Zahnfacturing</p>
        <p className="ml-auto hidden text-secundario md:block">Laboratorio dental digital en Durango</p>
      </header>

      <h1 className="px-6 pt-6 text-[40px] leading-[0.98] font-medium tracking-[-0.03em] text-balance md:text-[64px] xl:px-12 xl:pt-2 xl:text-[min(5.9vw,8.5rem)] xl:whitespace-nowrap">
        <span className="xl:block">Escaneamos en tu consultorio</span>{" "}
        <span className="xl:block">y tu corona se hace en Durango</span>
      </h1>

      <div className="px-6 pt-4 xl:mt-auto xl:px-12 xl:pb-12">
        <p className="xl:max-w-[18em] xl:text-[24px] xl:leading-[1.3]">Si tu primer caso no ajusta lo volvemos a hacer sin costo</p>
        <div className="mt-6 flex flex-col gap-2 md:flex-row md:gap-4">
          <BotonPixel tipo="agendar" lugar="portada" />
          <BotonPixel tipo="mandar" lugar="portada" />
        </div>
      </div>

      {/* La corona se sale por abajo a propósito, para verla de cerca */}
      <div
        aria-hidden="true"
        className="relative mx-6 mt-8 h-[252px] md:mx-auto md:h-[520px] md:w-[640px] xl:absolute xl:top-[calc(8.5rem+min(11.6vw,16.7rem))] xl:right-12 xl:bottom-0 xl:mt-0 xl:h-auto xl:w-[min(56vw,1080px)]"
      >
        <div className="absolute inset-x-0 top-0" style={{ aspectRatio: `${fija.width} / ${fija.height}` }}>
          <Image src={fija} alt="" unoptimized data-patron-fijo className="absolute inset-0 size-full" />
          <CoronaEscaneo />
        </div>
      </div>
    </section>
  );
}
