"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import PixelTransition from "@/componentes/reactbits/PixelTransition";

/**
 * Pasa de `antes` a `despues` con tramado cuando entra en pantalla, una sola vez.
 * Es decorativo: va inert para que no reciba teclado ni cursor.
 */
export function RevelarPixel({ antes, despues, className = "" }: { antes: ReactNode; despues: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visto, setVisto] = useState(false);

  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisto(true); o.disconnect(); } }, { threshold: 0.5 });
    o.observe(ref.current!);
    return () => o.disconnect();
  }, []);

  return (
    <div ref={ref} inert aria-hidden="true" className={className}>
      <PixelTransition
        firstContent={antes}
        secondContent={despues}
        active={visto}
        once
        pattern="dither"
        pixelColor="#0075F4"
        gridSize={24}
        fps={12}
        animationStepDuration={0.35}
        aspectRatio="auto"
        className="h-full w-full! rounded-none!"
      />
    </div>
  );
}
