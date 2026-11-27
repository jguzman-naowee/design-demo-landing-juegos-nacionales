import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

/** Leyenda plegada bajo la tabla: etiqueta compacta con chevron, `<details>` nativo. */
export const LegendDisclosure = ({ label, children }: { label: string; children: ReactNode }) => (
  <details className="group/legend rounded-container border border-border bg-surface px-4">
    <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-sm font-bold text-ink [&::-webkit-details-marker]:hidden">
      {label}
      <ChevronDown aria-hidden className="size-4 transition-transform group-open/legend:rotate-180" />
    </summary>
    <div className="flex flex-col gap-3 pt-1 pb-4">{children}</div>
  </details>
);
