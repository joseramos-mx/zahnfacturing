import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import escaneo from "@/imagenes/paso-1.webp";
import diseno from "@/imagenes/paso-2.webp";
import fabricacion from "@/imagenes/paso-3.webp";
import entrega from "@/imagenes/paso-4.webp";
import { Falta } from "../Falta";
import { Caso3D } from "./Caso3D";

const PASOS: { titulo: string; texto: ReactNode; imagen: StaticImageData }[] = [
  { titulo: "Escaneamos", imagen: escaneo, texto: "Agendas por WhatsApp y vamos a tu consultorio a escanear a tu paciente" },
  { titulo: "Diseñamos", imagen: diseno, texto: "Trazamos el margen y te mandamos el diseño para que lo apruebes" },
  { titulo: "Fabricamos", imagen: fabricacion, texto: "Con tu aprobación fresamos la pieza" },
  { titulo: "Recibes", imagen: entrega, texto: <>Te llega lista para colocar en <Falta /></> },
];

/* Cada paso se arma como la portada: la palabra atrás y la pieza en 3D encima */
export function ComoFunciona() {
  return (
    <section aria-labelledby="como-funciona" data-pasos className="fondo-claro bg-porcelana text-negro">
      <div data-escena>
        <div className="pasos-cabeza flex items-center justify-between px-5 md:px-10 lg:px-[4.8vw]">
          <h2 id="como-funciona" className="font-titular text-[24px] leading-none md:text-[28px]">Cómo funciona</h2>
          <div className="pasos-menu text-[13px] md:gap-[30px]">
            {PASOS.map(({ titulo }, i) => (
              <button key={titulo} type="button" data-ir={i} data-activo={i === 0 ? "" : undefined} aria-label={`Ver el paso ${i + 1}, ${titulo}`}>
                <span className="max-md:hidden">{titulo}</span>
              </button>
            ))}
          </div>
        </div>
        <ol className="lista-pasos">
          {PASOS.map(({ titulo, texto, imagen }, i) => (
            <li key={titulo} data-paso data-activo={i === 0 ? "" : undefined}>
              <Image src={imagen} alt="" unoptimized className="paso-fijo mx-auto h-auto w-full max-w-[390px]" />
              <h3 className="paso-titulo font-titular font-light uppercase">{titulo}</h3>
              <p className="paso-texto text-balance">{texto}</p>
            </li>
          ))}
        </ol>
        <div aria-hidden="true" className="escena-caso">
          <Caso3D />
        </div>
      </div>
    </section>
  );
}
