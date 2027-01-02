import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import pantalla from "@/imagenes/mileo.webp";
import resplandor from "@/imagenes/resplandor.webp";

const REGISTRO = "https://www.heymileo.com/registro";

/* La pantalla sale del mockup del cliente, con los nombres de doctores y pacientes cambiados por textos genéricos */
export function Mileo() {
  return (
    <section aria-labelledby="mileo" className="bg-porcelana px-3 pt-8 pb-28 md:px-5 md:pb-5">
      <div className="mileo-panel text-center text-blanco">
        <Image src={resplandor} alt="" unoptimized className="mileo-luz left-0" />
        <Image src={resplandor} alt="" unoptimized className="mileo-luz right-0 -scale-x-100" />
        <div className="mileo-cabeza">
          <div className="mileo-texto px-5">
            <h2 id="mileo" className="mileo-frase font-titular font-light uppercase">
              RMS <span aria-hidden="true" className="mileo-por">×</span>
              <span className="sr-only">y</span> Mileo
            </h2>
            <p className="mx-auto mt-5 max-w-[34em] text-[15px] text-balance text-blanco/80">
              En conjunto con Mileo llevamos tus pedidos digitales. Subes tu escaneo, apruebas el diseño y ves en qué va cada caso sin tener que llamar
            </p>
            <a
              href={REGISTRO}
              target="_blank"
              rel="noopener"
              data-mileo="registro"
              data-lugar="mileo"
              className="mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-blanco px-[1.4em] text-[14px] font-medium whitespace-nowrap text-negro transition-colors duration-200 hover:bg-porcelana max-md:w-full"
            >
              Crear mi cuenta en Mileo
              <ArrowUpRightIcon aria-hidden="true" size="1.2em" />
            </a>
          </div>
        </div>
        <div className="mileo-escena">
          <div className="mileo-pantalla">
            <Image src={pantalla} alt="Inicio de Mileo con los trabajos que puedes pedir y un diseño por aprobar" placeholder="blur" sizes="(min-width: 48rem) 84vw, 800px" />
          </div>
        </div>
      </div>
    </section>
  );
}
