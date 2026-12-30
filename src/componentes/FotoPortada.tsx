import { getImageProps } from "next/image";
import celular from "@/imagenes/portada-celular.jpg";
import escritorio from "@/imagenes/portada-escritorio.jpg";

/**
 * Para cambiar la foto reemplaza estos dos archivos en src/imagenes con el mismo nombre:
 *   portada-celular.jpg     vertical 4:5, mínimo 1200 x 1500, con la boca a media altura
 *   portada-escritorio.jpg  horizontal 1.9:1, mínimo 2400 x 1270, con la boca en el tercio de arriba
 * Luego ajusta ALT y pasa PROVISIONAL a false para quitar la etiqueta.
 */
const PROVISIONAL = true;
const ALT = "Paciente sonriendo mientras le escanean los dientes";

export function FotoPortada() {
  const comun = { alt: ALT, quality: 70, loading: "eager", fetchPriority: "high" } as const;
  const { props: horizontal } = getImageProps({
    ...comun,
    src: escritorio,
    sizes: "(min-width: 1200px) 1136px, 100vw",
  });
  const { props: vertical } = getImageProps({ ...comun, src: celular, sizes: "100vw" });

  return (
    <>
      <picture className="desvanecido absolute inset-x-0 top-0 -z-10 h-[65%] lg:h-full">
        <source media="(min-width: 768px)" srcSet={horizontal.srcSet} sizes={horizontal.sizes} />
        <img {...vertical} className="size-full object-cover object-bottom" />
      </picture>
      {PROVISIONAL && (
        <p className="absolute top-5 right-6 rounded-control border border-dashed border-secundario bg-negro/80 px-2 py-1 text-[13px] font-semibold">
          Foto provisional
        </p>
      )}
    </>
  );
}
