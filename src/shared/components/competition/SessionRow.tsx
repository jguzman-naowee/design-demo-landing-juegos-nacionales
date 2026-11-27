import { ChevronDown, Mars, Venus } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { CompetitionEvent } from "@/modules/competition/types";
import { Medal } from "./Medal";
import { LinkPendingChevron } from "@/shared/components/LinkPendingChevron";

interface SessionRowProps {
  /** Nombre de la prueba: «100 m», «-60 kg». Va en la ficha grande. */
  event: string;
  category: string;
  gender: CompetitionEvent["gender"];
  genderLabel: string;
  /** Escenario. */
  meta: string;
  /** Etapa: «Final», «Semifinal»… Pesa más que el escenario. */
  roundLabel: string;
  /** La final lleva la medalla en su etiqueta. */
  isFinal?: boolean;
  /** Solo se pinta si no es la habitual (oro, plata y bronce). */
  status: ReactNode;
  /** Página de la prueba completa. */
  href: string;
  hrefLabel: string;
  /** Detalle del resultado. Sin él (aún no se juega) la fila no se despliega. */
  children?: ReactNode;
}

const CHIP = "inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2 py-0.5 text-xs font-bold text-ink-soft";

const BUTTON =
  "relative inline-flex h-8 items-center justify-center rounded-full border text-xs font-bold transition-colors after:absolute after:-inset-y-1.5 after:inset-x-0 after:content-['']";
const FILLED = "border-brand-primary bg-brand-primary text-white hover:border-brand-primary-dark hover:bg-brand-primary-dark";

const GenderIcon = ({ gender }: { gender: CompetitionEvent["gender"] }) =>
  gender === "Femenino" ? <Venus aria-hidden className="size-3.5" /> : <Mars aria-hidden className="size-3.5" />;

const Head = ({ event, category, gender, genderLabel, meta, roundLabel, isFinal, status }: SessionRowProps) => (
  <span className="min-w-0 flex-1">
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span className="inline-flex items-center gap-1.5 rounded-md bg-surface-alt px-2 py-0.5 text-sm font-bold tracking-wide text-ink uppercase">
        {isFinal && <Medal type="gold" size={16} label="" />}
        {roundLabel}
      </span>
      <span className="text-xs text-neutral-600">{meta}</span>
      {status}
    </span>
    <span className="flex flex-col gap-1.5 pt-1.5 sm:flex-row sm:flex-wrap sm:items-center">
      {/* En móvil la prueba ocupa su fila; género y categoría van juntos debajo, como etiquetas. */}
      <span className="inline-flex items-center gap-2 text-base leading-6 font-extrabold text-ink">
        {event}
        <span className="hidden items-center gap-1 text-sm font-semibold text-ink-soft sm:inline-flex">
          {genderLabel}
          <GenderIcon gender={gender} />
        </span>
      </span>
      <span className="flex flex-wrap items-center gap-1.5">
        <span className={`${CHIP} sm:hidden`}>
          {genderLabel}
          <GenderIcon gender={gender} />
        </span>
        <span className={CHIP}>{category}</span>
      </span>
    </span>
  </span>
);

/** Arriba a la derecha el enlace a la prueba (sin borde, con flecha); abajo, con detalle, el botón de abrir. */
const Actions = ({ href, hrefLabel, event, chevron }: SessionRowProps & { chevron?: boolean }) => (
  <span className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end sm:self-stretch">
    <Link
      href={href}
      aria-label={`${hrefLabel}: ${event}`}
      className="relative inline-flex min-h-11 items-center gap-1 text-xs font-bold text-brand-primary hover:underline sm:min-h-0 sm:after:absolute sm:after:-inset-x-1 sm:after:-inset-y-3.5 sm:after:content-['']"
    >
      {hrefLabel}
      <LinkPendingChevron />
    </Link>
    {chevron && (
      // Con fondo: es lo que avisa de que la fila se abre.
      <span className={`${BUTTON} ${FILLED} size-8`}>
        <ChevronDown
          aria-hidden
          className="size-4 transition-transform duration-200 group-open/row:rotate-180"
        />
      </span>
    )}
  </span>
);

const ROW = "flex flex-col gap-1 px-4 py-5 sm:flex-row sm:items-start sm:gap-4 sm:px-5 sm:py-6";

/** Fila de una prueba, como en Ciclo Olímpico. Con resultado es un `<details>` anidado. */
export const SessionRow = ({ children, ...props }: SessionRowProps) =>
  children ? (
    <details className="group/row">
      <summary
        className={`${ROW} cursor-pointer list-none transition-colors hover:bg-chrome-hover [&::-webkit-details-marker]:hidden`}
      >
        <Head {...props} />
        <Actions {...props} chevron />
      </summary>
      <div className="border-t border-border bg-surface">{children}</div>
    </details>
  ) : (
    <div className={ROW}>
      <Head {...props} />
      <Actions {...props} />
    </div>
  );
