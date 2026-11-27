import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Velo con cargador sobre lo que cambia: sirve para sentir la actualización. Cubre su contenedor
 * (que debe ser `relative`) y el cargador se queda a la vista aunque el contenido sea largo.
 */
export const LoadingVeil = ({ on }: { on: boolean }) => (
  <div
    aria-hidden
    className={cn(
      "absolute inset-0 z-40 flex justify-center bg-surface/70 backdrop-blur-[1px] transition-opacity duration-200 motion-reduce:transition-none",
      on ? "opacity-100" : "pointer-events-none opacity-0",
    )}
  >
    <span className="sticky top-[40vh] mt-24 flex size-12 flex-none items-center justify-center self-start rounded-full bg-surface shadow-[0_6px_20px_rgba(24,30,71,0.18)]">
      <LoaderCircle className="size-6 animate-spin text-brand-primary motion-reduce:animate-none" />
    </span>
  </div>
);

/** Dispara el velo un rato cada vez que `bump` se llama: `full` si cambia todo, `part` si solo una parte. */
export const veilMs = { part: 350, full: 550 } as const;
