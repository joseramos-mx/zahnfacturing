import { WhatsappLogoIcon } from "@phosphor-icons/react/dist/ssr";
import { WHATSAPP_AGENDAR, WHATSAPP_MANDAR } from "@/lib/datos";

const TIPOS = {
  agendar: { href: WHATSAPP_AGENDAR, texto: "Agendar mi escaneo", clase: "bg-azul text-negro hover:bg-enlace" },
  mandar: { href: WHATSAPP_MANDAR, texto: "Mandar mi escaneo", clase: "border border-blanco/40 text-blanco hover:border-blanco" },
};

export function BotonPixel({ tipo, lugar, claro }: { tipo: keyof typeof TIPOS; lugar: string; claro?: boolean }) {
  const { href, texto, clase } = TIPOS[tipo];
  const colores = claro && tipo === "mandar" ? "border border-negro/55 text-negro hover:border-negro" : clase;
  const icono = tipo === "agendar" && <WhatsappLogoIcon aria-hidden="true" size={claro ? "1.35em" : 24} />;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      data-whatsapp={tipo}
      data-lugar={lugar}
      className={`inline-flex ${claro ? "h-11 text-[14px]" : "h-[max(3.5rem,3.3em)]"} items-center justify-center gap-2 px-[1.4em] font-medium whitespace-nowrap rounded-full transition-colors duration-200 ${colores}`}
    >
      {icono}
      {texto}
    </a>
  );
}
