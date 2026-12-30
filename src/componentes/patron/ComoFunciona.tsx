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

export function ComoFunciona() {
  return (
    <section aria-labelledby="como-funciona" data-pasos className="border-b border-linea bg-negro font-titular">
      <div data-escena className="marco">
        <div className="escena-texto">
          <h2 id="como-funciona" className="px-6 pt-10 text-[32px] leading-[1.05] tracking-[-0.03em] md:px-10 md:pt-14 md:text-[48px] xl:texto-seccion">
            Cómo funciona
          </h2>
          <ol className="lista-pasos">
            {PASOS.map(({ titulo, texto, imagen }, i) => (
              <li key={titulo} data-paso data-activo={i === 0 ? "" : undefined}>
                <Image src={imagen} alt="" unoptimized className="paso-fijo mb-6 h-auto w-full max-w-[390px]" />
                <h3 className="text-[24px] leading-[1.15] tracking-[-0.02em] md:text-[32px] xl:texto-paso">{titulo}</h3>
                <p className="mt-2 max-w-[34ch] text-secundario">{texto}</p>
              </li>
            ))}
          </ol>
        </div>
        <div aria-hidden="true" className="escena-caso">
          <Caso3D />
        </div>
      </div>
    </section>
  );
}
