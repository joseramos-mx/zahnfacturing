import type { StaticImageData } from "next/image";
import corona from "@/imagenes/corona.webp";
import coronaPuntos from "@/imagenes/puntos-corona.webp";
import puente from "@/imagenes/puente.webp";
import puentePuntos from "@/imagenes/puntos-puente.webp";
import carillas from "@/imagenes/carillas.webp";
import carillasPuntos from "@/imagenes/puntos-carillas.webp";
import provisional from "@/imagenes/provisional.webp";
import provisionalPuntos from "@/imagenes/puntos-provisional.webp";
import guarda from "@/imagenes/guarda.webp";
import guardaPuntos from "@/imagenes/puntos-guarda.webp";
import implante from "@/imagenes/implante.webp";
import implantePuntos from "@/imagenes/puntos-implante.webp";

// Sin número, wa.me abre WhatsApp con el mensaje y pide escoger a quién mandarlo.
const whatsapp = (mensaje: string) =>
  `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP ?? ""}?text=${encodeURIComponent(mensaje)}`;

export const WHATSAPP_AGENDAR = whatsapp("Hola, soy dentista en Durango y quiero agendar un escaneo");
export const WHATSAPP_MANDAR = whatsapp(
  "Hola, soy dentista en Durango, ya tengo escáner y quiero mandarles un caso",
);

export type Trabajo = {
  nombre: string;
  /** null cuando se cotiza por caso */
  precio: string | null;
  /** null se muestra como texto de relleno */
  entrega: string | null;
  render: StaticImageData;
  /** La misma pieza dibujada con puntos */
  puntos: StaticImageData;
};

export const TRABAJOS: Trabajo[] = [
  { nombre: "Zirconia monolítica", precio: "$1,450", entrega: null, render: corona, puntos: coronaPuntos },
  { nombre: "Zirconia multicapa", precio: "$1,750", entrega: null, render: puente, puntos: puentePuntos },
  { nombre: "Disilicato", precio: "$1,600", entrega: null, render: carillas, puntos: carillasPuntos },
  { nombre: "Provisional PMMA", precio: "$400", entrega: null, render: provisional, puntos: provisionalPuntos },
  { nombre: "Guarda oclusal", precio: "$700", entrega: null, render: guarda, puntos: guardaPuntos },
  { nombre: "Implante", precio: null, entrega: null, render: implante, puntos: implantePuntos },
];

/** null se muestra como texto de relleno. Ejemplo: "Incluyen IVA" */
export const IVA: string | null = null;
