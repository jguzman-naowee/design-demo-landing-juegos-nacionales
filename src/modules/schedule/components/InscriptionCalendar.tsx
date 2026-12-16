import { Download } from "lucide-react";
import { getLocale, getT } from "@/i18n/server";
import { publicPath } from "@/lib/publicPath";
import { ETAPA_DEMO, type Etapa, hoyDeEtapa } from "@/modules/competition/etapa";
import { cn } from "@/lib/utils";
import { DateTbcInfo } from "@/shared/components/DateTbcInfo";
import { EmptyState } from "@/shared/components/EmptyState";
import { StatusPill } from "@/shared/components/StatusPill";
import {
  formatDeadline,
  getDeadlines,
  getStageStatuses,
  groupStages,
  INSCRIPTION_CALENDAR_PNG,
  type InscriptionStage,
  type StageStatus,
} from "../inscriptionCalendar";

interface InscriptionCalendarProps {
  stages: InscriptionStage[];
  /** Etapa del evento: fija el «hoy» de los estados. Por defecto, la de la demo. */
  etapa?: Etapa;
  /** Fecha de corte explícita; manda sobre la etapa. */
  now?: Date;
}

// Cerrada: rayado y borde punteado; el texto «Cerrada» es la señal, no el color.
const CELL: Record<StageStatus, string> = {
  closed:
    "border border-dashed border-brand-primary text-brand-primary-dark bg-[repeating-linear-gradient(135deg,var(--color-brand-primary-100)_0_6px,var(--color-brand-primary-50)_6px_12px)]",
  next: "bg-brand-primary text-white ring-2 ring-brand-primary-dark ring-offset-2",
  upcoming: "bg-brand-primary text-white",
};

/**
 * Calendario de cierres de inscripción. Tabla desde `lg`; debajo, tarjetas por
 * etapa: en la diagonal, la única celda útil de cada fila quedaría fuera de vista.
 */
export const InscriptionCalendar = async ({
  stages,
  etapa = ETAPA_DEMO,
  now = new Date(`${hoyDeEtapa(etapa)}T12:00:00-05:00`),
}: InscriptionCalendarProps) => {
  const [t, locale] = await Promise.all([getT(), getLocale()]);

  if (stages.length === 0) return <EmptyState message={t("schedule.empty")} />;

  const statuses = getStageStatuses(stages, now);
  const deadlines = getDeadlines(stages).map((iso) => ({
    iso,
    ...formatDeadline(iso, locale),
  }));
  const groups = groupStages(stages);
  const today = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Bogota",
  }).format(now);

  const statusLabel = (status: StageStatus) =>
    status === "closed"
      ? t("schedule.status.closed")
      : status === "next"
        ? t("schedule.status.next")
        : null;

  // Sin valores, `t` deja el hueco `{date}` y así la fecha va en su `<time>`.
  const [closesBefore, closesAfter = ""] = t("schedule.table.closes").split(
    "{date}",
  );

  // La inscripción nominal es la que cierra pegada a la inauguración: se mueve con ella.
  const dependsOnOpening = (stage: InscriptionStage) =>
    stage.group === "schedule.group.nominal";

  const stageName = (stage: InscriptionStage) =>
    stage.group ? `${t(stage.group)} · ${t(stage.label)}` : t(stage.label);

  return (
    <div className="flex w-full flex-col gap-4">
      {/* Móvil y tableta: una tarjeta por etapa, con su fecha y su estado en texto. */}
      <ol className="grid gap-3 sm:grid-cols-2 lg:hidden">
        {stages.map((stage, i) => {
          const date = formatDeadline(stage.closesOn, locale);
          const label = statusLabel(statuses[i]);
          return (
            <li
              key={`${stage.group ?? ""}-${stage.label}`}
              className={cn(
                "flex items-start gap-3 rounded-container border bg-surface p-4",
                statuses[i] === "next"
                  ? "border-brand-primary ring-1 ring-brand-primary"
                  : "border-border-soft",
              )}
            >
              <span
                aria-hidden
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-primary text-sm font-bold text-white"
              >
                {i + 1}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="font-semibold text-ink">
                  <span className="sr-only">{i + 1}. </span>
                  {stageName(stage)}
                </p>
                <p className="flex flex-wrap items-center text-sm text-ink-soft">
                  <span>
                    {closesBefore}
                    <time dateTime={stage.closesOn} className="font-semibold">
                      {date.full}
                    </time>
                    {closesAfter}
                  </span>
                  {dependsOnOpening(stage) && (
                    <DateTbcInfo kind="inscription" className="-my-3 ml-1" />
                  )}
                </p>
                {label && (
                  <StatusPill
                    tone={statuses[i] === "next" ? "scheduled" : "finished"}
                    className="self-start"
                  >
                    {label}
                  </StatusPill>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {/* El cuadro es decorativo: el significado lo da el texto de al lado. */}
      <p className="hidden items-center justify-center gap-2 text-sm leading-5 text-ink lg:flex">
        <span
          aria-hidden
          className="size-3 shrink-0 rounded-[2px] bg-brand-primary"
        />
        {t("schedule.legend")}
      </p>

      {/* Escritorio: tabla. La región solo desplaza con zoom o texto ampliado. */}
      <div
        role="region"
        aria-label={t("schedule.table.region")}
        tabIndex={0}
        className="relative hidden w-full overflow-x-auto rounded-container border border-border-soft bg-surface lg:block"
      >
        <table className="w-full min-w-[56rem] table-fixed border-separate border-spacing-0 text-left text-ink">
          <caption className="sr-only">{t("schedule.table.caption")}</caption>
          {/* Anchos fijos: el rótulo de estado no debe ensanchar su columna. */}
          <colgroup>
            <col className="w-16" />
            <col className="w-40" />
            <col />
            {deadlines.map((d) => (
              <col key={d.iso} className="w-24" />
            ))}
          </colgroup>

          <thead>
            <tr>
              <th
                scope="col"
                className="border-b border-border-soft px-2 py-4 text-center font-bold"
              >
                {t("schedule.table.number")}
              </th>
              <th
                scope="col"
                colSpan={2}
                className="border-b border-border-soft px-4 py-4 font-bold"
              >
                {t("schedule.table.status")}
              </th>
              {deadlines.map((d) => (
                <th
                  key={d.iso}
                  scope="col"
                  className="border-b border-l border-border-soft px-1 py-4 text-center align-bottom"
                >
                  <time dateTime={d.iso} className="flex flex-col">
                    <span className="text-2xl leading-7 font-bold">
                      {d.day}
                    </span>
                    <span className="font-semibold">{t(d.monthKey)}</span>
                    <span className="text-sm text-ink-muted">{d.year}</span>
                  </time>
                </th>
              ))}
            </tr>
          </thead>

          {/* Un `<tbody>` por grupo: `scope="rowgroup"` cubre el tbody que lo contiene. */}
          {groups.map((group) => (
            <tbody key={group.items[0].index}>
              {group.items.map(({ stage, index }, j) => {
                const status = statuses[index];
                const label = statusLabel(status);
                return (
                  <tr
                    key={`${stage.group ?? ""}-${stage.label}`}
                    className={cn(
                      status === "next"
                        ? "bg-brand-primary-50"
                        : index % 2 === 1
                          ? "bg-surface-alt"
                          : "bg-surface",
                    )}
                  >
                    <td className="border-b border-border-soft px-2 py-2 text-center">
                      <span className="mx-auto flex size-8 items-center justify-center rounded-full bg-brand-primary text-sm font-bold text-white">
                        {index + 1}
                      </span>
                    </td>

                    {group.group && j === 0 && (
                      <th
                        scope="rowgroup"
                        rowSpan={group.items.length}
                        className="border-r border-b border-border-soft bg-surface px-4 font-semibold"
                      >
                        {t(group.group)}
                      </th>
                    )}

                    <th
                      scope="row"
                      colSpan={group.group ? 1 : 2}
                      className="border-b border-border-soft px-4 py-2 font-normal"
                    >
                      <span className="flex items-center gap-1">
                        {t(stage.label)}
                        {dependsOnOpening(stage) && (
                          <DateTbcInfo kind="inscription" className="-my-2" />
                        )}
                      </span>
                    </th>

                    {deadlines.map((d) => {
                      const closes = d.iso === stage.closesOn;
                      return (
                        <td
                          key={d.iso}
                          className="border-b border-l border-border-soft px-1.5 py-2"
                        >
                          {closes && (
                            <span
                              className={cn(
                                "flex h-11 items-center justify-center rounded-[4px] text-2xs font-bold tracking-label uppercase",
                                CELL[status],
                              )}
                            >
                              <span className="sr-only">
                                {t("schedule.legend")}
                                {label ? ": " : ""}
                              </span>
                              {label}
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          ))}
        </table>
      </div>

      <div className="flex flex-col items-start gap-2 text-sm text-ink-soft md:flex-row md:items-center md:justify-between">
        <p>{t("schedule.status.asOf", { date: today })}</p>
        <a
          href={publicPath(INSCRIPTION_CALENDAR_PNG)}
          download
          className="inline-flex items-center gap-1.5 font-semibold text-brand-primary underline underline-offset-4"
        >
          <Download aria-hidden className="size-4" />
          {t("schedule.download")}
        </a>
      </div>
    </div>
  );
};
