import Image from "next/image";
import { IVA, TRABAJOS, type Trabajo } from "@/lib/datos";
import { BotonWhatsApp } from "./BotonWhatsApp";
import { Falta } from "./Falta";

function Tarjeta({ nombre, precio, entrega, render }: Trabajo) {
  return (
    <li
      data-entrada
      className="filo entrada flex items-center gap-4 rounded-tarjeta border border-borde bg-tarjeta p-4 md:flex-col md:items-stretch md:gap-6 md:p-6"
    >
      <div className="relative grid size-28 shrink-0 place-items-center md:h-52 md:w-full">
        <div aria-hidden="true" className="halo absolute inset-0 md:inset-x-6" />
        <Image src={render} alt="" sizes="(min-width: 768px) 184px, 100px" className="relative size-25 md:size-46" />
      </div>
      <div>
        <h3 className="font-semibold">{nombre}</h3>
        {precio ? (
          <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
            <span className="text-[28px] leading-tight font-bold tracking-[-0.02em] tabular-nums md:text-[34px]">
              {precio}
            </span>
            <span className="text-[15px] text-secundario">por unidad</span>
          </p>
        ) : (
          <p className="mt-1 text-[22px] leading-tight font-light md:text-[34px]">Cotiza tu caso</p>
        )}
        <p className="mt-2 text-[15px] text-secundario">Entrega <span className="ml-1">{entrega ?? <Falta />}</span></p>
      </div>
    </li>
  );
}

export function Precios() {
  return (
    <section aria-labelledby="precios" className="mx-auto max-w-[1200px] px-5 pt-20 pb-32 md:px-8 md:pt-32 md:pb-32">
      <h2 id="precios" className="text-[30px] leading-[1.1] tracking-[-0.02em] md:text-[40px]">
        <span className="block font-bold">Trabajos y precios</span>{" "}
        <span className="block font-light">para que cotices hoy</span>
      </h2>
      <ul className="mt-8 grid gap-3 md:mt-12 md:grid-cols-2 md:gap-5 lg:grid-cols-3">
        {TRABAJOS.map((t) => (
          <Tarjeta key={t.nombre} {...t} />
        ))}
      </ul>
      <div className="mt-6 md:mt-10 md:flex md:items-center md:justify-between">
        <p className="text-[15px] text-secundario">
          Precios por unidad para dentistas
          <span className="mt-1 block">{IVA ?? <>IVA <span className="ml-1"><Falta /></span></>}</span>
        </p>
        {/* En celular ya está el botón fijo */}
        <BotonWhatsApp lugar="precios" className="max-md:hidden" />
      </div>
    </section>
  );
}
