import { Suspense } from "react";
import { crumb } from "@/config/routes";
import { getT } from "@/i18n/server";
import { buildCalendarModel } from "@/modules/competition/calendarModel";
import { competition } from "@/modules/competition/queries";
import type { RawParams } from "@/modules/competition/selectors";
import { competitionSnapshot } from "@/modules/competition/snapshot";
import { PageHero } from "@/shared/components/PageHero";
import { CompetitionLayoutFallback } from "@/shared/components/competition/CompetitionLayout";
import { CalendarBody, CalendarFromUrl } from "../components/CalendarBody";

/**
 * Calendario y resultados. Con servidor filtra aquí, con los parámetros de la
 * petición; en la copia estática (`params` nulo) filtra el navegador con el
 * mismo modelo y la misma presentación.
 */
export const CalendarView = async ({ params }: { params: RawParams | null }) => {
  const t = await getT();
  const hero = <PageHero crumbs={[crumb(t, "home", "nav.home"), { label: t("calendar.title") }]} title={t("calendar.title")} />;

  if (!params) {
    return (
      <Suspense fallback={<CompetitionLayoutFallback hero={hero} />}>
        <CalendarFromUrl hero={hero} data={competitionSnapshot()} />
      </Suspense>
    );
  }
  return <CalendarBody hero={hero} model={buildCalendarModel(competition, params)} />;
};
