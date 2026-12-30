import Image from "next/image";
import { GLIFOS } from "@/lib/glifos";
import { IVA, TRABAJOS } from "@/lib/datos";
import { Falta } from "../Falta";
import { BotonPixel } from "./BotonPixel";
import { RevelarPixel } from "./RevelarPixel";

/** Glifo que llena cada cuadro antes de volverse pieza, en el orden de TRABAJOS */
const GLIFO = [8, 6, 3, 2, 9, 7];

function Puntos({ n }: { n: number }) {
  const g = GLIFOS[n - 1];
  return (
    <svg className="size-full">
      <defs>
        <pattern id={`trabajo-${n}`} width={24} height={24} patternUnits="userSpaceOnUse">
          {g.d && <path d={g.d} fill="#0075F4" fillRule="evenodd" />}
          {g.s && <path d={g.s} fill="none" stroke="#0075F4" strokeWidth={3} />}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#trabajo-${n})`} />
    </svg>
  );
}

export function PreciosPatron() {
  return (
    <section aria-labelledby="precios" className="bg-negro font-titular">
      <div className="px-6 pt-12 pb-32 xl:px-12 md:pb-24">
        <h2 id="precios" className="text-[40px] leading-[0.98] font-medium tracking-[-0.03em]">
          Trabajos y precios
        </h2>
        <ul className="mt-8 grid gap-px border border-linea bg-linea md:grid-cols-2 xl:grid-cols-3">
          {TRABAJOS.map(({ nombre, precio, entrega, render }, i) => (
            <li key={nombre} className="flex bg-negro md:block">
              <RevelarPixel
                className="w-28 shrink-0 min-[360px]:w-36 self-stretch md:h-72 md:w-auto"
                antes={<Puntos n={GLIFO[i]} />}
                despues={
                  <div className="grid size-full place-items-center bg-azul">
                    <Image src={render} alt="" sizes="(min-width: 768px) 208px, 112px" className="size-28 md:size-52" />
                  </div>
                }
              />
              <div className="p-4 md:p-6">
                <h3>{nombre}</h3>
                <p className={`mt-1 leading-none font-medium tracking-[-0.03em] ${precio ? "text-[40px]" : "text-[28px] md:text-[40px]"}`}>{precio ?? "Cotiza tu caso"}</p>
                <p className="mt-3 font-mono text-[13px] text-secundario">
                  {precio && <span className="block">Por unidad</span>}
                  Entrega {entrega ?? <Falta />}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-6 md:flex md:items-center md:justify-between">
          <p className="font-mono text-[13px] text-secundario">
            Precios por unidad para dentistas
            <span className="mt-1 block">{IVA ?? <>IVA <Falta /></>}</span>
          </p>
          <div className="max-md:hidden">
            <BotonPixel tipo="agendar" lugar="precios" />
          </div>
        </div>
      </div>
    </section>
  );
}
