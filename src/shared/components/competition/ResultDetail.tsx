import Link from "next/link";
import { routeHref } from "@/config/routes";
import { cn } from "@/lib/utils";
import type { ResolvedResult } from "@/modules/competition/calendarModel";
import { Flag } from "./Flag";
import { PositionCircle } from "./PositionCircle";

/** Detalle de un resultado: marcador (conjunto) o tabla de posiciones (individual). */
export const ResultDetail = ({
  result,
  medals = false,
  linkAthletes = false,
}: {
  /** Con los nombres ya resueltos: así se pinta igual desde el servidor que en la copia estática. */
  result: ResolvedResult;
  medals?: boolean;
  /** Solo fuera de `SessionItem`, que ya es un enlace: un `<a>` no puede ir dentro de otro. */
  linkAthletes?: boolean;
}) => {
  if (result.kind === "match") {
    return (
      <div className="flex flex-wrap items-center justify-center gap-4 py-6 sm:gap-8">
        <span className="flex items-center gap-2.5 text-lg font-extrabold text-brand-primary">
          <Flag url={result.home.flagUrl} width={36} />
          {result.home.name}
        </span>
        <span className="rounded-lg bg-surface-muted px-4 py-2 text-lg font-black text-ink tabular-nums">
          {result.home.score} – {result.away.score}
        </span>
        <span className="flex items-center gap-2.5 text-lg font-extrabold text-ink">
          {result.away.name}
          <Flag url={result.away.flagUrl} width={36} />
        </span>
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
            <span className={cn("block text-sm font-bold", entry.position === 1 ? "text-brand-primary" : "text-ink")}>
              {linkAthletes && entry.athleteName ? (
                <Link href={`${routeHref("athletes")}/${entry.athleteId}`} className="relative after:absolute after:inset-x-0 after:-inset-y-3.5 after:content-[''] hover:underline">
                  {entry.athleteName}
                </Link>
              ) : (
                entry.athleteName ?? entry.athleteId
              )}
            </span>
            <span className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-muted">
              <Flag url={entry.flagUrl} width={20} />
              {entry.delegationName}
            </span>
          </span>
          {entry.mark && <span className="text-sm font-extrabold text-ink tabular-nums">{entry.mark}</span>}
        </li>
      ))}
    </ol>
  );
};
