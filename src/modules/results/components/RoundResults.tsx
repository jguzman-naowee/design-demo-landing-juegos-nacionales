import { LinkPendingChevron } from "@/shared/components/LinkPendingChevron";
import Link from "next/link";
import { routeHref } from "@/config/routes";
import { getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import type { ResolvedResult } from "@/modules/competition/calendarModel";
import { Flag } from "@/shared/components/competition/Flag";
import { PositionCircle } from "@/shared/components/competition/PositionCircle";

const TH = "py-3 text-xs font-extrabold tracking-label text-neutral-600 uppercase";
const LINK = "relative after:absolute after:inset-x-0 after:-inset-y-3.5 after:content-[''] hover:underline";
const DETAILS =
  "inline-flex min-h-11 w-40 items-center justify-center gap-1 rounded-full border border-border-field text-sm font-bold text-brand-primary hover:border-brand-primary";

/** Un rival; sin `score` el partido aún no se juega. */
type Side = Omit<Extract<ResolvedResult, { kind: "match" }>["home"], "score"> & { score?: number };

// El ganador pesa más que el perdedor; en empate (o sin marcador) los dos igual.
const weight = (own?: number, rival?: number) =>
  own === undefined || rival === undefined || own === rival
    ? "font-bold text-ink"
    : own > rival
      ? "font-extrabold text-ink"
      : "font-medium text-neutral-600";

const Team = ({ side, align, weightClass }: { side: Side; align: "end" | "start"; weightClass: string }) => (
  <Link
    href={`${routeHref("delegations")}/${side.delegationId}`}
    className={cn(
      "flex min-w-0 flex-col items-center gap-2 text-center text-base leading-tight hover:underline md:flex-row md:gap-3.5 md:text-lg",
      align === "end" ? "md:flex-row-reverse md:text-right" : "md:text-left",
      weightClass,
    )}
  >
    <Flag url={side.flagUrl} width={44} />
    <span className="min-w-0">{side.name}</span>
  </Link>
);

/**
 * Resultado de una ronda en tabla de columnas fijas: el marcador cae siempre en el
 * mismo eje y las banderas quedan pegadas a él, sea cual sea el largo del nombre.
 */
export const RoundResults = async ({
  round,
  result,
  medals = false,
  detailsHref,
  detailsLabel,
}: {
  round: string;
  /** Un partido aún por jugar se pasa con `score` vacío: la fila muestra «vs». */
  result: ResolvedResult | { kind: "match"; home: Side; away: Side };
  medals?: boolean;
  /** Detalle del partido; solo aplica a conjunto con rivales definidos. */
  detailsHref?: string;
  detailsLabel?: string;
}) => {
  const t = await getT();

  if (result.kind === "match") {
    const { home, away } = result;
    const details = detailsHref && (
      <Link href={detailsHref} aria-label={detailsLabel} className={DETAILS}>
        {t("event.viewMatch")}
        <LinkPendingChevron />
      </Link>
    );
    return (
      <div className="border-t border-border-soft">
        <table className="w-full table-fixed border-collapse">
          <caption className="sr-only">{t("event.resultOf", { round })}</caption>
          <colgroup>
            <col />
            <col className="w-24 md:w-36 lg:w-44" />
            <col />
            <col className="hidden md:table-column md:w-56" />
          </colgroup>
          <thead className="bg-surface-soft">
            <tr className="border-b border-border-soft">
              <th scope="col" className={cn(TH, "pr-2 pl-4 text-center md:pr-3 md:pl-8 md:text-right")}>{t("event.col.home")}</th>
              <th scope="col" className={cn(TH, "text-center")}>{t("match.score")}</th>
              <th scope="col" className={cn(TH, "pr-4 pl-2 text-center md:pr-6 md:pl-3 md:text-left")}>{t("event.col.away")}</th>
              <th scope="col" className="hidden md:table-cell">
                <span className="sr-only">{t("event.col.action")}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="py-5 pr-2 pl-4 md:py-6 md:pr-3 md:pl-8">
                <div className="flex justify-center md:justify-end">
                  <Team side={home} align="end" weightClass={weight(home.score, away.score)} />
                </div>
              </td>
              <td className="py-5 text-center md:py-6">
                {home.score !== undefined && away.score !== undefined ? (
                  <span className="inline-block w-20 rounded-control bg-surface-muted py-3 font-display text-xl font-black text-ink tabular-nums md:w-32 md:text-3xl lg:w-40 lg:text-4xl">
                    {home.score} – {away.score}
                  </span>
                ) : (
                  <span className="inline-block w-20 rounded-control border border-dashed border-neutral-300 py-3 font-display text-lg font-black text-neutral-600 md:w-32">
                    vs
                  </span>
                )}
              </td>
              <td className="py-5 pr-4 pl-2 md:py-6 md:pr-6 md:pl-3">
                <div className="flex justify-center md:justify-start">
                  <Team side={away} align="start" weightClass={weight(away.score, home.score)} />
                </div>
              </td>
              <td className="hidden pr-8 text-right md:table-cell">{details}</td>
            </tr>
          </tbody>
        </table>
        {details && <div className="flex justify-center border-t border-border-soft px-4 py-4 md:hidden">{details}</div>}
      </div>
    );
  }

  // Combate, tiro, gimnasia…: el puesto es el resultado; una columna de guiones no informa.
  const hasMarks = result.entries.some((entry) => entry.mark);

  return (
    <div className="border-t border-border-soft">
      <table className="w-full table-fixed border-collapse">
        <caption className="sr-only">{t("event.resultOf", { round })}</caption>
        <colgroup>
          <col className="w-16 md:w-28" />
          <col />
          <col className="hidden md:table-column md:w-80" />
          {hasMarks && <col className="w-24 md:w-36" />}
        </colgroup>
        <thead className="bg-surface-soft">
          <tr className="border-b border-border-soft">
            <th scope="col" className={cn(TH, "pl-4 text-center md:pl-8")}>{t("medals.col.rank")}</th>
            <th scope="col" className={cn(TH, "px-3 text-left md:px-6")}>{t("event.col.athlete")}</th>
            <th scope="col" className={cn(TH, "hidden pr-6 text-left md:table-cell")}>{t("competition.label.delegation")}</th>
            {hasMarks && <th scope="col" className={cn(TH, "pr-4 text-right md:pr-8")}>{t("event.col.mark")}</th>}
          </tr>
        </thead>
        <tbody>
          {result.entries.map((entry) => (
            <tr key={entry.athleteId} className="border-b border-border-soft last:border-b-0 even:bg-surface-muted">
              <td className="py-4 pl-4 md:pl-8">
                <div className="flex justify-center">
                  <PositionCircle position={entry.position} medals={medals} />
                </div>
              </td>
              <td className="px-3 py-4 md:px-6">
                <span className={cn("block text-base font-bold", entry.position === 1 ? "text-brand-primary" : "text-ink")}>
                  {entry.athleteName ? (
                    <Link href={`${routeHref("athletes")}/${entry.athleteId}`} className={LINK}>
                      {entry.athleteName}
                    </Link>
                  ) : (
                    entry.athleteId
                  )}
                </span>
                {/* En móvil la delegación baja bajo el nombre: no cabe su columna. */}
                <span className="mt-1 flex items-center gap-1.5 text-sm text-ink-muted md:hidden">
                  <Flag url={entry.flagUrl} width={20} />
                  {entry.delegationName}
                </span>
              </td>
              <td className="hidden py-4 pr-6 md:table-cell">
                <Link
                  href={`${routeHref("delegations")}/${entry.delegationId}`}
                  className="relative after:absolute after:inset-x-0 after:-inset-y-3 after:content-[''] flex items-center gap-3.5 text-base font-medium text-ink-soft hover:underline"
                >
                  <Flag url={entry.flagUrl} width={44} />
                  <span className="min-w-0">{entry.delegationName}</span>
                </Link>
              </td>
              {hasMarks && (
                <td className="py-4 pr-4 text-right text-base font-extrabold text-ink tabular-nums md:pr-8 md:text-lg">
                  {entry.mark ?? "—"}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
