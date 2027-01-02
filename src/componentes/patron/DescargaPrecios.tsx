import { DownloadSimpleIcon } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import folleto from "@/imagenes/folleto.webp";

const PDF = "/lista-de-precios-zahnfacturing.pdf";

/* El folleto abre la frase en dos como la corona en la portada. El PDF sale de /folleto. */
export function DescargaPrecios() {
  return (
    <section aria-labelledby="precios" className="fondo-claro overflow-clip bg-porcelana px-5 pt-20 pb-20 text-center text-negro md:pt-32 md:pb-28">
      <div className="descarga halo-grano">
        <h2 id="precios" className="descarga-frase font-titular font-light uppercase">
          <span>Lista de</span> <span>precios</span>
        </h2>
        <a href={PDF} download data-descarga="folleto" data-lugar="imagen" tabIndex={-1} aria-hidden="true" className="descarga-hoja">
          <Image src={folleto} alt="" sizes="(min-width: 64rem) 38vw, 84vw" className="h-auto w-full" />
        </a>
      </div>
      <p className="mt-12 text-[15px] text-balance md:mt-16">Todos los trabajos con su precio por unidad para dentistas</p>
      <a
        href={PDF}
        download
        data-descarga="folleto"
        data-lugar="precios"
        className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-negro px-[1.4em] text-[14px] font-medium whitespace-nowrap text-blanco transition-colors duration-200 hover:bg-tinta max-md:w-full"
      >
        <DownloadSimpleIcon aria-hidden="true" size="1.35em" />
        Descargar lista de precios
      </a>
    </section>
  );
}
