"use client";

import Link from "next/link";
import { useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import { CURRENT_DAY } from "@/modules/competition/constants";
import { EmptyState } from "@/shared/components/EmptyState";
import { SessionStatusLabel } from "@/shared/components/competition/SessionStatusPill";
import type { DayProgramData } from "../dayProgram";

const TH = "px-3 py-2 text-left text-xs font-bold tracking-label text-neutral-600 uppercase";
const TD = "px-3 py-2 align-middle";

/** Programación de la jornada en tabla compacta: la de hoy o, si hoy no hay competencias, la del próximo día que las tenga. */
export const DayProgram = ({ data }: { data: DayProgramData }) => {
  const t = useT();

  const day = data.items.find((item) => item.day >= CURRENT_DAY)?.day ?? CURRENT_DAY;
  const rows = data.items.filter((item) => item.day === day);

  const body = () => {
    if (data.items.length === 0) return <EmptyState message={t("dayProgram.emptyAll")} />;
    if (rows.length === 0) return <EmptyState message={t("calendar.empty")} />;
    return (
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">{t("dayProgram.title")}</caption>
        <thead className="sticky top-0 z-10 bg-surface-muted">
          <tr>
            <th scope="col" className={TH}>{t("dayProgram.time")}</th>
            <th scope="col" className={TH}>{t("competition.label.event")}</th>
            <th scope="col" className={cn(TH, "hidden md:table-cell")}>{t("competition.venue")}</th>
            <th scope="col" className={cn(TH, "text-right")}>{t("competition.label.status")}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((item) => (
            <tr key={item.id} className="hover:bg-surface-muted">
              <td className={cn(TD, "w-16 font-extrabold text-ink tabular-nums")}>{item.time}</td>
              <td className={cn(TD, "min-w-0")}>
                <Link href={`/resultados/${item.eventId}`} className="relative font-bold text-ink after:absolute after:inset-x-0 after:-inset-y-3.5 after:content-[''] hover:text-brand-primary hover:underline">
                  {item.sportName} · {item.event}
                </Link>
                <span className="block text-xs text-ink-soft">
                  {[item.category, item.round].filter(Boolean).join(" · ")}
                </span>
              </td>
              <td className={cn(TD, "hidden text-ink-soft md:table-cell")}>{item.venueName}</td>
              <td className={cn(TD, "text-right whitespace-nowrap")}>
                <SessionStatusLabel status={item.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  // Sin tarjeta propia, bajo lg el aire extra evita que el título se lea como pie de la tarjeta de arriba.
  return (
    <section
      id="programacion-del-dia"
      aria-labelledby="day-program-title"
      className="mt-4 flex h-full scroll-mt-24 flex-col gap-3 lg:mt-0"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h3 id="day-program-title" className="text-lg font-bold text-ink">
          {t("dayProgram.title")}
        </h3>
        <p role="status" className="text-sm font-semibold text-ink-soft">
          {t(rows.length === 1 ? "dayProgram.count.one" : "dayProgram.count.other", { n: rows.length })}
        </p>
      </div>

      {/* Sobre lg la altura la pone la columna de tarjetas; la tabla se desplaza dentro. */}
      <div className="max-h-96 min-h-0 flex-1 overflow-y-auto rounded-control border border-border-soft lg:max-h-none">{body()}</div>
    </section>
  );
};
