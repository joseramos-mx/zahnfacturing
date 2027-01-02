import Image from "next/image";
import nube1 from "@/imagenes/nube-1.webp";
import nube2 from "@/imagenes/nube-2.webp";
import trama from "@/imagenes/corona-trama.webp";
import logo from "@/imagenes/zahnfact.svg";
import { WHATSAPP_AGENDAR } from "@/lib/datos";
import { BotonPixel } from "./BotonPixel";
import { CoronaPorcelana } from "./CoronaPorcelana";

const ENLACE = "flex min-h-11 items-center whitespace-nowrap underline-offset-4 hover:underline";

/* Alto en % de la portada, ancho en vw, vuelta completa en segundos y en qué punto empieza.
   Las chicas van más lento y más tenues, como si estuvieran lejos. */
const NUBES = [
  { imagen: nube2, top: 25, ancho: 15, dura: 300, va: 195, tono: 0.7 },
  { imagen: nube1, top: 6, ancho: 13, dura: 320, va: 125, tono: 0.7 },
  { imagen: nube2, top: 9, ancho: 30, dura: 200, va: 52, tono: 0.95 },
  { imagen: nube1, top: 13, ancho: 27, dura: 220, va: 172, tono: 0.95 },
];

/* Adaptada de Split Gap Hero de @kedhareswer en 21st.dev. La frase entra completa,
   la corona sube y la abre en dos. En celular se queda completa detrás de la corona. */
export function PortadaCamino() {
  return (
    <section id="portada" className="portada-camino relative flex flex-col overflow-hidden bg-porcelana text-negro">
      <div aria-hidden="true" className="camino-cielo">
        {NUBES.map(({ imagen, top, ancho, dura, va, tono }) => (
          <Image key={top} src={imagen} alt="" unoptimized loading="eager" fetchPriority="low" className="camino-nube" style={{ top: `${top}%`, width: `max(${ancho}vw, ${ancho * 7}px)`, opacity: tono, animationDuration: `${dura}s`, animationDelay: `-${va}s` }} />
        ))}
        <div className="camino-campo" />
      </div>

      <header className="relative z-20 flex items-center justify-between px-5 py-3 md:px-10 lg:px-[4.8vw]">
        {/* El logo es blanco, aquí se ve en negro sin tocar el archivo */}
        <Image src={logo} alt="RMS Zahnfacturing" unoptimized preload className="h-8 w-auto brightness-0 max-[359px]:h-6" />
        <nav aria-label="Secciones" className="flex gap-4 text-[13px] md:gap-[30px]">
          <a href="#como-funciona" className={ENLACE}>Cómo funciona</a>
          <a href="#precios" className={ENLACE}>Precios</a>
          <a href={WHATSAPP_AGENDAR} target="_blank" rel="noopener" data-whatsapp="agendar" data-lugar="menu" className={`${ENLACE} max-md:hidden`}>Contacto</a>
        </nav>
      </header>

      <div className="camino-escena">
        <h1 className="camino-frase font-titular font-light uppercase">
          <span className="camino-mitad camino-izq"><span>Nada en</span></span>{" "}
          <span className="camino-mitad camino-der"><span>tu camino</span></span>
        </h1>
        <div aria-hidden="true" className="camino-corona">
          <Image src={trama} alt="" unoptimized loading="eager" fetchPriority="high" className="absolute inset-0 size-full" />
          <CoronaPorcelana />
        </div>
      </div>

      <div className="camino-texto relative z-10 flex flex-col items-center px-6 text-center text-(length:--texto)">
        <p className="max-w-[32em] text-balance">Escaneamos en tu consultorio y tu corona se hace en Durango</p>
        <p className="max-w-[32em] text-balance text-tinta">Si tu primer caso no ajusta lo volvemos a hacer sin costo</p>
        <div className="mt-[1.6em] flex w-full flex-col gap-2.5 md:w-auto md:flex-row">
          <BotonPixel tipo="agendar" lugar="portada" claro />
          <BotonPixel tipo="mandar" lugar="portada" claro />
        </div>
      </div>
    </section>
  );
}
