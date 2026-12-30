import Image from "next/image";
import logo from "@/imagenes/zahnfact.svg";
import { WHATSAPP_MANDAR } from "@/lib/datos";
import { BotonWhatsApp } from "./BotonWhatsApp";
import { FotoPortada } from "./FotoPortada";

export function Portada() {
  return (
    <>
      <header className="mx-auto flex max-w-[1200px] items-center gap-3 px-5 py-3 md:px-8 md:py-5">
        <Image src={logo} alt="RMS Zahnfacturing" unoptimized preload className="h-10 w-auto" />
        <p className="leading-tight">
          <span className="block text-[19px] font-bold">Zahnfacturing</span>
          <span className="block text-[13px] text-secundario">Laboratorio dental digital</span>
        </p>
      </header>

      <div id="portada" className="mx-auto max-w-[1200px] px-2 md:px-8">
        {/* El alto deja ver el título de la siguiente sección */}
        <section className="relative isolate flex min-h-[clamp(580px,100svh-14rem,720px)] flex-col justify-end overflow-hidden rounded-foto lg:min-h-[clamp(520px,100svh-19rem,720px)]">
          <FotoPortada />
          <div className="px-4 pb-6 md:p-12">
            <h1 className="text-[36px] leading-[1.05] tracking-[-0.02em] text-balance md:text-[52px]">
              <span className="block font-bold">Escaneamos en tu consultorio</span>{" "}
              <span className="block font-light">y tu corona se hace en Durango</span>
            </h1>
            <p className="mt-4">Si tu primer caso no ajusta lo volvemos a hacer sin costo</p>
            <div className="mt-6 flex flex-col gap-3 md:flex-row">
              <BotonWhatsApp lugar="portada" />
              <a
                href={WHATSAPP_MANDAR}
                target="_blank"
                rel="noopener"
                data-whatsapp="mandar"
                data-lugar="portada"
                className="inline-flex min-h-13 items-center justify-center rounded-control border border-secundario px-6 text-[19px] font-semibold transition-colors duration-150 hover:border-blanco"
              >
                Mandar mi escaneo
              </a>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
