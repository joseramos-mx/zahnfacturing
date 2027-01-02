import type { Metadata } from "next";
import Image from "next/image";
import { Falta } from "@/componentes/Falta";
import portada from "@/imagenes/folleto.webp";
import logo from "@/imagenes/zahnfact.svg";
import { IVA, TRABAJOS } from "@/lib/datos";

export const metadata: Metadata = { title: "Lista de precios de Zahnfacturing", robots: { index: false, follow: false } };

const HOJA = "relative h-[210mm] w-[297mm] overflow-hidden break-after-page last:break-after-auto";
const CUADRICULA = "linear-gradient(rgb(255 255 255 / 7%) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 7%) 1px, transparent 1px)";

/* Folleto del que sale el PDF que se descarga: la portada y la lista. Si cambia un precio
   en datos.ts hay que correr scripts/folleto.mjs para volver a hacerlo. */
export default function Folleto() {
  return (
    <main className="w-[297mm] text-[15px] text-blanco">
      <style>{"@page{size:297mm 210mm;margin:0}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}"}</style>
      <div className={HOJA}>
        <Image src={portada} alt="La tecnología detrás de cada sonrisa" unoptimized loading="eager" className="size-full object-cover" />
      </div>
      <div className={`${HOJA} bg-[#01020f]`}>
        <div className="absolute inset-0" style={{ backgroundImage: CUADRICULA, backgroundSize: "36.5px 30.5px" }} />
        <div className="relative flex h-full flex-col px-[88px] py-[64px]">
          <h1 className="text-[52px] leading-none font-bold tracking-[-0.02em]">Lista de precios</h1>
          <p className="mt-4 text-[17px] text-secundario">Precios por unidad para dentistas</p>
          <ul className="mt-11 text-[25px] leading-none">
            {TRABAJOS.map(({ nombre, precio }) => (
              <li key={nombre} className="flex items-baseline justify-between border-b border-blanco/15 py-[17px]">
                <span>{nombre}</span>
                <span className="font-semibold">{precio ?? "Cotiza tu caso"}</span>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex items-end justify-between">
            <div className="grid gap-2.5 text-secundario">
              <p>{IVA ?? <>IVA <Falta /></>}</p>
              <p>Entrega <Falta /></p>
              <p>Agenda tu escaneo por WhatsApp <Falta /></p>
            </div>
            <Image src={logo} alt="RMS Zahnfacturing" unoptimized loading="eager" className="h-11 w-auto" />
          </div>
        </div>
      </div>
    </main>
  );
}
