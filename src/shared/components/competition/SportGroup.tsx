import { ChevronDown } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { SportPictogram } from "@/components/UX-UI/SportIcon/SportPictogram";

interface SportGroupProps {
  sportId: string;
  sport: string;
  /** «12 actividades · 3 finalizadas». */
  count: string;
  /** Chips de medallas y píldora «En juego», a la derecha. */
  badges?: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}

/**
 * Acordeón de un deporte, como fila de una lista con divisores. `<details>` nativo: sin JS y
 * varios abiertos a la vez. El grupo `/sport` evita girar los chevrones anidados.
 */
export const SportGroup = ({ sportId, sport, count, badges, defaultOpen, children }: SportGroupProps) => (
  <details
    open={defaultOpen}
    className="group/sport overflow-hidden border-b border-border bg-surface first:border-t"
  >
    <summary className="flex cursor-pointer list-none items-center gap-4 p-4 transition-colors hover:bg-chrome-hover sm:p-5 [&::-webkit-details-marker]:hidden">
      <span className="flex size-14 shrink-0 items-center justify-center sm:size-16">
        <SportPictogram sportId={sportId} name={sport} size={56} className="size-12 text-ink-soft sm:size-14" />
      </span>
      <span className="min-w-0 flex-1">
        <Link
          href={`/deportes/${sportId}#calendario`}
          className="relative inline-block text-lg font-bold text-ink hover:underline after:absolute after:-inset-y-3.5 after:inset-x-0 after:content-[''] sm:text-xl"
        >
          {sport}
        </Link>
        <span className="mt-0.5 block text-sm text-neutral-600">{count}</span>
        {badges && <span className="mt-2 flex flex-wrap gap-1.5 sm:hidden">{badges}</span>}
      </span>
      {badges && <span className="hidden shrink-0 flex-wrap items-center justify-end gap-1.5 sm:flex">{badges}</span>}
      <ChevronDown
        aria-hidden
        className="size-6 shrink-0 text-ink-muted transition-transform duration-200 group-open/sport:rotate-180"
      />
    </summary>
    <div className="divide-y divide-border border-t border-border bg-surface [&>*:last-child]:pb-10 [&>*:last-child:not([open]):hover]:bg-chrome-hover [&>*:nth-child(even)]:bg-surface-soft">{children}</div>
  </details>
);
