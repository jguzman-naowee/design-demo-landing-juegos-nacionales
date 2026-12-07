import { Suspense } from "react";
import { Container } from "@/components/UX-UI/Container";
import { ProgramSection } from "../components/ProgramSection";
import { GamesScheduleExplorer } from "../components/GamesScheduleExplorer";
import { DayProgram } from "../components/DayProgram";
import { ExplorerGrid } from "../components/explorer/ExplorerGrid";
import { buildDayProgram, shouldShowDayProgram } from "../dayProgram";
import { buildGamesSchedule } from "../buildGamesSchedule";
import { FINAL_DAYS } from "@/modules/competition/constants";
import { type Etapa, hoyDeEtapa } from "@/modules/competition/etapa";
import { buildExplorerModel } from "@/modules/competition/explorerModel";
import { datosDe } from "@/modules/competition/porEtapa";
import { crumb } from "@/config/routes";
import { getT } from "@/i18n/server";
import { PageHero } from "@/shared/components/PageHero";
import { PorEtapa } from "@/shared/components/etapa/PorEtapa";
import { SoloEn } from "@/shared/components/etapa/SoloEn";
import { Skeleton } from "@/shared/components/Skeleton";

/**
 * Cronograma de los Juegos: línea de tiempo o mes (`?vista=mes`) y debajo el
 * programa deportivo. El bloque de cierres de inscripción está oculto (DC-110).
 */
export const ScheduleView = async () => {
  const t = await getT();
  // Sin filtros: la misma grilla de deportes × días que abre calendario-resultados.
  const gamesModel = (etapa: Etapa) => buildExplorerModel(datosDe(etapa), {}, etapa);
  const dayProgramData = buildDayProgram();

  return (
    <>
      <PageHero
        crumbs={[crumb(t, "home", "nav.home"), { label: t("page.schedule") }]}
        title={t("page.schedule")}
        description={t("schedule.intro")}
      />

      {/* Una variante por grilla distinta (el «Hoy» marcado cambia con la etapa); el «hoy» del resto lo lee `useToday`. */}
      <PorEtapa
        clave={(etapa) => {
          if (etapa === "sin-contenido") return etapa;
          const { today, ...grid } = gamesModel(etapa);
          return JSON.stringify([today <= FINAL_DAYS ? today : 0, grid]);
        }}
        vista={(etapa) => {
          const vacio = etapa === "sin-contenido";
          return (
            <Container className="pt-10 pb-0 md:pt-14">
              {/* `useSearchParams` exige frontera: en la copia estática la vista se resuelve en el navegador. */}
              <Suspense fallback={<Skeleton className="h-[40rem] w-full motion-reduce:animate-none" />}>
                <GamesScheduleExplorer
                  schedule={buildGamesSchedule(t, etapa)}
                  serverToday={hoyDeEtapa(etapa)}
                  gamesGrid={vacio ? undefined : <ExplorerGrid model={gamesModel(etapa)} />}
                  dayProgram={!vacio && shouldShowDayProgram(dayProgramData) ? <DayProgram data={dayProgramData} /> : undefined}
                />
              </Suspense>
            </Container>
          );
        }}
      />

      {/* Sin programación cargada no hay programa deportivo que mostrar. */}
      <SoloEn etapas={["antes", "en-juego", "despues"]}>
        <ProgramSection />
      </SoloEn>
    </>
  );
};
