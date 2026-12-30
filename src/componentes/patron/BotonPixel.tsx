import { WhatsappLogoIcon } from "@phosphor-icons/react/dist/ssr";
import { WHATSAPP_AGENDAR, WHATSAPP_MANDAR } from "@/lib/datos";

const TIPOS = {
  agendar: { href: WHATSAPP_AGENDAR, texto: "Agendar mi escaneo", clase: "bg-azul text-negro" },
  mandar: { href: WHATSAPP_MANDAR, texto: "Mandar mi escaneo", clase: "border border-blanco text-blanco" },
};

export function BotonPixel({ tipo, lugar }: { tipo: keyof typeof TIPOS; lugar: string }) {
  const { href, texto, clase } = TIPOS[tipo];
  const icono = tipo === "agendar" && <WhatsappLogoIcon aria-hidden="true" size={24} />;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      data-whatsapp={tipo}
      data-lugar={lugar}
      className={`boton-pixel relative inline-flex h-14 items-center justify-center gap-2 px-6 font-medium whitespace-nowrap ${clase}`}
    >
      {icono}
      {texto}
      {/* La misma etiqueta en negro sobre blanco, que se descubre por escalones */}
      <span aria-hidden="true" className="relleno absolute -inset-px flex items-center justify-center gap-2 bg-blanco text-negro">
        {icono}
        {texto}
      </span>
    </a>
  );
}
