import { Suspense } from "react";
import { Container } from "@/components/UX-UI/Container";
import { ProgramSection } from "../components/ProgramSection";
import { GamesScheduleExplorer } from "../components/GamesScheduleExplorer";
import { DayProgram } from "../components/DayProgram";
import { ExplorerGrid } from "../components/explorer/ExplorerGrid";
import { buildDayProgram, shouldShowDayProgram } from "../dayProgram";
import { buildGamesSchedule } from "../buildGamesSchedule";
import { buildExplorerModel } from "@/modules/competition/explorerModel";
import { competition } from "@/modules/competition/queries";
import { todayInBogota } from "../gamesSchedule";
import { crumb } from "@/config/routes";
import { getT } from "@/i18n/server";
import { PageHero } from "@/shared/components/PageHero";
import { Skeleton } from "@/shared/components/Skeleton";

/**
 * Cronograma de los Juegos: línea de tiempo o mes (`?vista=mes`) y debajo el
 * programa deportivo. El bloque de cierres de inscripción está oculto (DC-110).
 */
export const ScheduleView = async () => {
  const t = await getT();
  const now = new Date();
  const schedule = buildGamesSchedule(t);
  // Sin filtros: la misma grilla de deportes × días que abre calendario-resultados.
  const gamesModel = buildExplorerModel(competition, {});
  const dayProgramData = buildDayProgram();

  return (
    <>
      <PageHero
        crumbs={[crumb(t, "home", "nav.home"), { label: t("page.schedule") }]}
        title={t("page.schedule")}
        description={t("schedule.intro")}
      />

      <Container className="pt-10 pb-0 md:pt-14">
        {/* `useSearchParams` exige frontera: en la copia estática la vista se resuelve en el navegador. */}
        <Suspense fallback={<Skeleton className="h-[40rem] w-full motion-reduce:animate-none" />}>
          <GamesScheduleExplorer
            schedule={schedule}
            serverToday={todayInBogota(now)}
            gamesGrid={<ExplorerGrid model={gamesModel} />}
            dayProgram={shouldShowDayProgram(dayProgramData) ? <DayProgram data={dayProgramData} /> : undefined}
          />
        </Suspense>
      </Container>

      <ProgramSection />
    </>
  );
};
