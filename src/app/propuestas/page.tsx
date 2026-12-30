import { GLIFOS, type Glifo } from "@/lib/glifos";

function Dibujo({ g, lado }: { g: Glifo; lado: number }) {
  return (
    <svg aria-hidden="true" width={lado} height={lado} viewBox="0 0 24 24" fill="#0075F4">
      {g.d && <path d={g.d} fillRule="evenodd" />}
      {g.s && <path d={g.s} fill="none" stroke="#0075F4" strokeWidth={3} />}
    </svg>
  );
}

/** Hoja de los diez glifos */
export default function Hoja() {
  return (
    <main className="mx-auto max-w-[1344px] px-4 py-12 font-titular md:px-12">
      <h1 className="text-[40px] leading-[0.98] font-medium tracking-[-0.03em]">Diez glifos</h1>
      <p className="mt-4 text-secundario">De ligero a pesado. El peso del glifo es la densidad.</p>
      <ol className="mt-12 grid grid-cols-2 gap-px border border-linea bg-linea md:grid-cols-5">
        {GLIFOS.map((g, i) => (
          <li key={g.nombre} className="bg-negro p-6">
            <Dibujo g={g} lado={120} />
            <div className="mt-6 flex h-6 items-end gap-4">
              <Dibujo g={g} lado={24} />
              <Dibujo g={g} lado={16} />
            </div>
            <p className="mt-6 font-mono text-[13px] text-secundario">
              {String(i + 1).padStart(2, "0")} {g.nombre}
            </p>
          </li>
        ))}
      </ol>
      <div aria-hidden="true" className="mt-12 grid grid-cols-10">
        {GLIFOS.map((g, i) => (
          <svg key={g.nombre} viewBox="0 0 96 96" className="block w-full">
            <defs>
              <pattern id={`r${i}`} width={24} height={24} patternUnits="userSpaceOnUse">
                {g.d && <path d={g.d} fill="#0075F4" fillRule="evenodd" />}
                {g.s && <path d={g.s} fill="none" stroke="#0075F4" strokeWidth={3} />}
              </pattern>
            </defs>
            <path d="M0 0h96v96h-96z" fill={i === 9 ? "#0075F4" : `url(#r${i})`} />
          </svg>
        ))}
      </div>
    </main>
  );
}
