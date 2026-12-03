"use client";

import { Badge } from "@/components/UX-UI/Badge";
import { useLocale, useT } from "@/i18n/LocaleProvider";
import { useToday } from "@/modules/schedule/hooks/useToday";
import { dayMonth, longDate } from "@/modules/schedule/scheduleFormat";
import { VOLUNTEER_PERIOD } from "../data";

const STATE_TONE = { upcoming: "warning", open: "success", closed: "neutral" } as const;

/** Periodo de inscripción y su estado; el estado se calcula en el navegador para que no se añeje en la copia estática. */
export const VolunteerPeriod = ({ today }: { today: string }) => {
  const t = useT();
  const locale = useLocale();
  const now = useToday(today);
  const { start, end } = VOLUNTEER_PERIOD;
  const state = now < start ? "upcoming" : now > end ? "closed" : "open";
  const range = t("schedule.range", { from: dayMonth(start, locale), to: longDate(end, locale) });

  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-base font-semibold text-neutral-900">
      {t("volunteers.period.label", { range })}
      <Badge tone={STATE_TONE[state]}>{t(`volunteers.period.${state}`)}</Badge>
    </p>
  );
};
