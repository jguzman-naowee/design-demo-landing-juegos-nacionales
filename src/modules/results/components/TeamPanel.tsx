"use client";

import { ChevronDown } from "lucide-react";
import { type ReactNode, useId, useState } from "react";
import { cn } from "@/lib/utils";
import { useNarrow } from "@/modules/schedule/hooks/useNarrow";

/**
 * Tarjeta de un equipo. En móvil es un acordeón (la nómina son ~20 filas por equipo) y
 * desde `md` va siempre abierta, una al lado de la otra.
 */
export const TeamPanel = ({
  label,
  header,
  defaultOpen = false,
  children,
}: {
  label: string;
  header: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}) => {
  const narrow = useNarrow();
  const [open, setOpen] = useState(defaultOpen);
  const panel = useId();
  const expanded = !narrow || open;

  return (
    <section aria-label={label} className="overflow-hidden rounded-container border border-border-soft bg-surface">
      <h3 className="border-b border-border-soft bg-surface-muted font-display text-lg font-extrabold text-ink">
        <button
          type="button"
          disabled={!narrow}
          aria-expanded={narrow ? open : undefined}
          aria-controls={panel}
          onClick={() => setOpen(!open)}
          className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left disabled:cursor-default"
        >
          {header}
          {narrow && (
            <ChevronDown aria-hidden className={cn("ml-auto size-5 flex-none transition-transform", open && "rotate-180")} />
          )}
        </button>
      </h3>
      <div id={panel} hidden={!expanded}>
        {children}
      </div>
    </section>
  );
};
