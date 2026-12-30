import { WhatsappLogoIcon } from "@phosphor-icons/react/dist/ssr";
import { WHATSAPP_AGENDAR } from "@/lib/datos";

/**
 * El único botón con relleno de la página.
 * Va a 19 px en 700 porque el blanco sobre #1975F9 da 4.2:1 y AA solo lo
 * acepta en texto grande.
 */
export function BotonWhatsApp({ lugar, className = "" }: { lugar: string; className?: string }) {
  return (
    <a
      href={WHATSAPP_AGENDAR}
      target="_blank"
      rel="noopener"
      data-whatsapp="agendar"
      data-lugar={lugar}
      className={`inline-flex min-h-13 items-center justify-center gap-2.5 rounded-control bg-accion px-6 text-[19px] font-bold text-blanco transition-colors duration-150 hover:bg-marca ${className}`}
    >
      <WhatsappLogoIcon aria-hidden="true" size={24} />
      Agendar mi escaneo
    </a>
  );
}
