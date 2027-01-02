"use client";

import { useEffect, useState } from "react";
import { BotonPixel } from "./patron/BotonPixel";

/** En celular, el botón queda abajo cuando la portada ya salió de la pantalla. */
export function BotonFijo() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const portada = document.getElementById("portada");
    if (!portada) return;
    const observador = new IntersectionObserver(([e]) => setVisible(!e.isIntersecting));
    observador.observe(portada);
    return () => observador.disconnect();
  }, []);

  if (!visible) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 grid bg-porcelana/90 text-negro backdrop-blur-md px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden">
      <BotonPixel tipo="agendar" lugar="fijo" claro />
    </div>
  );
}
