import Image from "next/image";
import trama from "@/imagenes/corona-trama.webp";
import logo from "@/imagenes/zahnfact.svg";
import { BotonPixel } from "./BotonPixel";
import { CoronaPorcelana } from "./CoronaPorcelana";

export function PortadaPorcelana() {
  return (
    <section id="portada" className="relative overflow-hidden bg-negro font-titular">
      <div className="relative z-10 flex flex-col px-6 md:px-10 xl:h-[max(620px,100svh-max(7.5rem,11svh))] xl:px-[max(2.5rem,3.5vw)]">
        <header className="flex items-center gap-8 py-5 md:py-7">
          <Image src={logo} alt="RMS Zahnfacturing" unoptimized preload className="h-8 w-auto xl:h-[max(2rem,2.1vw)]" />
          <p className="hidden text-secundario md:block">Laboratorio dental digital en Durango</p>
        </header>

        <h1 className="mt-6 max-w-[11.5em] text-[min(32px,8.8vw)] leading-[1.08] tracking-[-0.03em] md:mt-14 md:text-[48px] xl:mt-auto xl:texto-porcelana">
          Escaneamos en tu consultorio y tu corona se hace en Durango
        </h1>
        <div className="mt-4 md:mt-6 xl:mb-[max(4rem,9svh)]">
          <p className="max-w-[32ch] text-secundario">Si tu primer caso no ajusta lo volvemos a hacer sin costo</p>
          <div className="mt-7 flex flex-col gap-3 md:flex-row xl:mt-9">
            <BotonPixel tipo="agendar" lugar="portada" />
            <BotonPixel tipo="mandar" lugar="portada" />
          </div>
        </div>
        {/* En celular y tableta la corona va debajo del texto */}
        <div className="h-[258px] md:h-[520px] xl:hidden" />
      </div>

      <div aria-hidden="true" className="corona-porcelana absolute aspect-square">
        <Image src={trama} alt="" unoptimized loading="eager" fetchPriority="high" className="absolute inset-0 size-full [image-rendering:pixelated]" />
        <CoronaPorcelana />
      </div>
      {/* La corona se pierde en el negro en vez de cortarse */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-negro to-transparent md:h-64 xl:h-[38%]" />
    </section>
  );
}
