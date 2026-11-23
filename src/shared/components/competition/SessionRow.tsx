import { ChevronDown, ChevronRight, Mars, Trophy, Venus } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { CompetitionEvent } from "@/modules/competition/types";

interface SessionRowProps {
  /** Nombre de la prueba: «100 m», «-60 kg». Va en la ficha grande. */
  event: string;
  category: string;
  gender: CompetitionEvent["gender"];
  genderLabel: string;
  /** «Final · Estadio El Campín». */
  meta: string;
  /** Texto de la etiqueta destacada; solo se pasa en la final. */
  finalLabel?: string;
  status: ReactNode;
  /** Página de la prueba completa. */
  href: string;
  hrefLabel: string;
  /** Detalle del resultado. Sin él (aún no se juega) la fila no se despliega. */
  children?: ReactNode;
}

const CHIP = "inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2 py-0.5 text-xs font-bold text-ink-soft";

const Head = ({ event, category, gender, genderLabel, meta, finalLabel, status }: SessionRowProps) => (
  <>
    <span className="min-w-0 flex-1">
      <span className="flex flex-wrap items-center gap-2">
        <span className="rounded-control border border-border bg-surface-alt px-3 py-1.5 text-base font-extrabold text-ink">
          {event}
        </span>
        <span className={CHIP}>{category}</span>
        <span className={CHIP}>
          {gender === "Femenino" ? <Venus aria-hidden className="size-3.5" /> : <Mars aria-hidden className="size-3.5" />}
          {genderLabel}
        </span>
      </span>
      <span className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm text-neutral-600">
        {finalLabel && (
          <span className="inline-flex items-center gap-1 rounded-md bg-brand-primary-100 px-2 py-0.5 text-xs font-extrabold tracking-wide text-brand-primary-dark uppercase">
            <Trophy aria-hidden className="size-3.5" />
            {finalLabel}
          </span>
        )}
        {meta}
      </span>
    </span>
    <span className="shrink-0 self-center">{status}</span>
  </>
);

const ROW = "flex items-start gap-3 px-4 py-4 sm:gap-4 sm:px-5";

/** Fila de una prueba, como en Ciclo Olímpico. Con resultado es un `<details>` anidado. */
export const SessionRow = ({ children, ...props }: SessionRowProps) =>
  children ? (
    <details className="group/row">
      <summary
        className={`${ROW} cursor-pointer list-none transition-colors hover:bg-chrome-hover [&::-webkit-details-marker]:hidden`}
      >
        <Head {...props} />
        <ChevronDown
          aria-hidden
          className="size-5 shrink-0 self-center text-ink-muted transition-transform duration-200 group-open/row:rotate-180"
        />
      </summary>
      <div className="border-t border-border bg-surface">
        {children}
        <p className="px-4 pb-4 text-center sm:px-6">
          <Link href={props.href} className="relative text-sm font-bold text-brand-primary hover:underline after:absolute after:inset-x-0 after:-inset-y-3.5 after:content-['']">
            {props.hrefLabel}
          </Link>
        </p>
      </div>
    </details>
  ) : (
    <div className={ROW}>
      <Head {...props} />
      <Link
        href={props.href}
        aria-label={`${props.hrefLabel}: ${props.event}`}
        className="relative flex size-5 shrink-0 items-center justify-center self-center text-ink-muted hover:text-brand-primary after:absolute after:-inset-3 after:content-['']"
      >
        <ChevronRight aria-hidden className="size-5" />
      </Link>
    </div>
  );
