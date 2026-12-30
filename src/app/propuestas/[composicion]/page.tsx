import { PortadaPatron } from "@/componentes/patron/PortadaPatron";
import { Precios } from "@/componentes/Precios";
import type { Composicion } from "@/lib/patron";

export const dynamicParams = false;
export const generateStaticParams = () => ["diente", "bloques", "tramado"].map((composicion) => ({ composicion }));

export default async function Propuesta({ params }: { params: Promise<{ composicion: string }> }) {
  const { composicion } = await params;
  return (
    <main>
      <PortadaPatron composicion={composicion as Composicion} />
      {/* La siguiente sección va sin cambios, solo sube para asomarse */}
      <div className="xl:-mt-24">
        <Precios />
      </div>
    </main>
  );
}
