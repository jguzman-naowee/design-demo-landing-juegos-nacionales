import Link from "next/link";
import { routeHref } from "@/config/routes";
import { cn } from "@/lib/utils";
import { getAthlete, getDelegation } from "@/modules/competition/queries";
import type { SessionResult } from "@/modules/competition/types";
import { Flag } from "./Flag";
import { PositionCircle } from "./PositionCircle";

const delegationName = (id: string) => getDelegation(id)?.name ?? id;

/** Detalle de un resultado: marcador (conjunto) o tabla de posiciones (individual). */
export const ResultDetail = ({
  result,
  medals = false,
  linkAthletes = false,
}: {
  result: SessionResult;
  medals?: boolean;
  /** Solo fuera de `SessionItem`, que ya es un enlace: un `<a>` no puede ir dentro de otro. */
  linkAthletes?: boolean;
}) => {
  if (result.kind === "match") {
    return (
      <div className="flex flex-wrap items-center justify-center gap-4 py-6 sm:gap-8">
        <span className="flex items-center gap-2.5 text-lg font-extrabold text-brand-primary">
          <Flag url={getDelegation(result.home.delegationId)?.flagUrl} width={36} />
          {delegationName(result.home.delegationId)}
        </span>
        <span className="rounded-lg bg-surface-muted px-4 py-2 text-lg font-black text-ink tabular-nums">
          {result.home.score} – {result.away.score}
        </span>
        <span className="flex items-center gap-2.5 text-lg font-extrabold text-ink">
          {delegationName(result.away.delegationId)}
          <Flag url={getDelegation(result.away.delegationId)?.flagUrl} width={36} />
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
              {linkAthletes && getAthlete(entry.athleteId) ? (
                <Link href={`${routeHref("athletes")}/${entry.athleteId}`} className="relative after:absolute after:inset-x-0 after:-inset-y-3.5 after:content-[''] hover:underline">
                  {getAthlete(entry.athleteId)?.name}
                </Link>
              ) : (
                getAthlete(entry.athleteId)?.name ?? entry.athleteId
              )}
            </span>
            <span className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-muted">
              <Flag url={getDelegation(entry.delegationId)?.flagUrl} width={20} />
              {delegationName(entry.delegationId)}
            </span>
          </span>
          {entry.mark && <span className="text-sm font-extrabold text-ink tabular-nums">{entry.mark}</span>}
        </li>
      ))}
    </ol>
  );
};
