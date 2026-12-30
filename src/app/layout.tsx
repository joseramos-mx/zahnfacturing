import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";

const fuente = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--fuente", display: "swap" });
const titular = Space_Grotesk({ subsets: ["latin"], variable: "--fuente-titular", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--fuente-mono", weight: "400", display: "swap" });

const titulo = "Zahnfacturing, laboratorio dental digital en Durango";
const descripcion =
  "Escaneamos en tu consultorio y tu corona se hace en Durango. Si ya tienes escáner mándanos tu caso por WhatsApp.";

// La imagen para compartir es opengraph-image.jpg, en esta misma carpeta
export const metadata: Metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SITIO ? new URL(process.env.NEXT_PUBLIC_SITIO) : undefined,
  title: titulo,
  description: descripcion,
  applicationName: "Zahnfacturing",
  openGraph: { title: titulo, description: descripcion, siteName: "Zahnfacturing", locale: "es_MX", type: "website" },
  twitter: { card: "summary_large_image", title: titulo, description: descripcion },
};

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark", viewportFit: "cover" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className={`${fuente.variable} ${titular.variable} ${mono.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
