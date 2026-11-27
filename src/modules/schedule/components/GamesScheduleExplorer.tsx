"use client";

import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { SegmentedControl } from "@/components/UX-UI/SegmentedControl";
import { routeHref } from "@/config/routes";
import { useT } from "@/i18n/LocaleProvider";
import type { GamesSchedule } from "../gamesSchedule";
import { useNarrow } from "../hooks/useNarrow";
import { useToday } from "../hooks/useToday";
import { ScheduleAgenda } from "./ScheduleAgenda";
import { ScheduleMonth } from "./ScheduleMonth";
import { ScheduleStatusCards } from "./ScheduleStatusCards";
import { ScheduleTimeline } from "./ScheduleTimeline";

export const MONTH_VIEW = "mes";
const TIMELINE_VIEW = "linea";

interface GamesScheduleExplorerProps {
  schedule: GamesSchedule;
  /** «Hoy» del servidor, para hidratar sin desajuste. */
  serverToday: string;
  /** Grilla de calendario-resultados para el zoom «Los Juegos». */
  gamesGrid?: ReactNode;
}

/** Cronograma interactivo: la vista va en la URL (`?vista=mes`) para poder enlazarla. */
export const GamesScheduleExplorer = ({ schedule, serverToday, gamesGrid }: GamesScheduleExplorerProps) => {
  const t = useT();
  const today = useToday(serverToday);
  const view = useSearchParams().get("vista");
  const narrow = useNarrow();
  // Sin elección explícita, el móvil abre en «Mes»: la línea de tiempo pide más ancho del que hay.
  const isMonth = view === MONTH_VIEW || (view !== TIMELINE_VIEW && narrow);
  const base = routeHref("enrollmentSchedule");
  const switcher = (
    <SegmentedControl
      label={t("schedule.view.label")}
      className="h-13"
      items={[
        { label: t("schedule.view.timeline"), href: `${base}?vista=${TIMELINE_VIEW}`, active: !isMonth },
        { label: t("schedule.view.month"), href: `${base}?vista=${MONTH_VIEW}`, active: isMonth },
      ]}
    />
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="border-b border-border pb-8">
        <ScheduleStatusCards schedule={schedule} today={today} />
      </div>

      {isMonth ? (
        <>
          <ScheduleMonth schedule={schedule} today={today} switcher={switcher} />
          {narrow && <ScheduleAgenda schedule={schedule} today={today} />}
        </>
      ) : (
        <>
          <ScheduleTimeline schedule={schedule} today={today} switcher={switcher} gamesGrid={gamesGrid} />
          <ScheduleAgenda schedule={schedule} today={today} />
        </>
      )}
    </div>
  );
};
