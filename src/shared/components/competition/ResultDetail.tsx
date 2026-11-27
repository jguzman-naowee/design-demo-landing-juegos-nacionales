import Link from "next/link";
import type { ReactNode } from "react";
import { routeHref } from "@/config/routes";
import { cn } from "@/lib/utils";
import type { ResolvedResult } from "@/modules/competition/calendarModel";
import { Flag } from "./Flag";
import { PositionCircle } from "./PositionCircle";

const LINK =
  "relative after:absolute after:inset-x-0 after:-inset-y-3.5 after:content-[''] hover:underline";

/** Nombre de la delegación; con `linked` lleva a su ficha. */
const DelegationName = ({
  id,
  name,
  linked,
}: {
  id: string;
  name: string;
  linked: boolean;
}) =>
  linked ? (
    <Link href={`${routeHref("delegations")}/${id}`} className={LINK}>
      {name}
    </Link>
  ) : (
    <>{name}</>
  );

/** Detalle de un resultado: marcador (conjunto) o tabla de posiciones (individual). */
export const ResultDetail = ({
  result,
  medals = false,
  linkAthletes = false,
  action,
  scoreHref,
}: {
  /** Con los nombres ya resueltos: así se pinta igual desde el servidor que en la copia estática. */
  result: ResolvedResult;
  medals?: boolean;
  /** Enlaza deportistas y delegaciones a su perfil. No va dentro de otro `<a>`. */
  linkAthletes?: boolean;
  /** Enlace que va en la misma línea del marcador (p. ej. «Ver detalles»). */
  action?: ReactNode;
  /** Con él, el marcador lleva al detalle del partido. */
  scoreHref?: string;
}) => {
  if (result.kind === "match") {
    // Cada equipo es un enlace entero (bandera y nombre) a su delegación.
    const team = (side: typeof result.home, flagFirst: boolean) => {
      const content = (
        <>
          {flagFirst && <Flag url={side.flagUrl} width={36} />}
          {side.name}
          {!flagFirst && <Flag url={side.flagUrl} width={36} />}
        </>
      );
      return linkAthletes ? (
        <Link
          href={`${routeHref("delegations")}/${side.delegationId}`}
          className={cn(
            LINK,
            "flex cursor-pointer items-center gap-2.5 text-lg font-bold",
          )}
        >
          {content}
        </Link>
      ) : (
        <span className="flex items-center gap-2.5 text-lg font-bold">
          {content}
        </span>
      );
    };
    return (
      <div className="flex flex-wrap items-center justify-center gap-4 py-6 sm:gap-8">
        {team(result.home, true)}
        {scoreHref ? (
          <Link
            href={scoreHref}
            className="cursor-pointer rounded-lg bg-surface-muted px-4 py-2 text-lg font-black text-ink tabular-nums transition-colors hover:bg-brand-primary-50 hover:text-brand-primary-dark"
          >
            {result.home.score} – {result.away.score}
          </Link>
        ) : (
          <span className="rounded-lg bg-surface-muted px-4 py-2 text-lg font-black text-ink tabular-nums">
            {result.home.score} – {result.away.score}
          </span>
        )}
        {team(result.away, false)}
        {action}
      </div>
    );
  }

  return (
    <ol className="flex flex-col">
      {result.entries.map((entry) => (
        <li
          key={entry.athleteId}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 odd:bg-surface-muted"
        >
          <PositionCircle position={entry.position} medals={medals} />
          <span className="min-w-0 flex-1">
            <span
              className={cn(
                "block text-sm font-bold",
                entry.position === 1 ? "text-brand-primary" : "text-ink",
              )}
            >
              {linkAthletes && entry.athleteName ? (
                <Link
                  href={`${routeHref("athletes")}/${entry.athleteId}`}
                  className="relative after:absolute after:inset-x-0 after:-inset-y-3.5 after:content-[''] hover:underline"
                >
                  {entry.athleteName}
                </Link>
              ) : (
                (entry.athleteName ?? entry.athleteId)
              )}
            </span>
            <span className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-muted">
              <Flag url={entry.flagUrl} width={20} />
              <DelegationName
                id={entry.delegationId}
                name={entry.delegationName}
                linked={linkAthletes}
              />
            </span>
          </span>
          {entry.mark && (
            <span className="text-sm font-extrabold text-ink tabular-nums">
              {entry.mark}
            </span>
          )}
        </li>
      ))}
    </ol>
  );
};
