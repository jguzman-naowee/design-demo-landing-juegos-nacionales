import { Suspense } from "react";
import { Container } from "@/components/UX-UI/Container";
import { crumb } from "@/config/routes";
import { getT } from "@/i18n/server";
import { buildExplorerModel, type ExplorerRaw } from "@/modules/competition/explorerModel";
import { datosDe } from "@/modules/competition/porEtapa";
import { competitionSnapshot } from "@/modules/competition/snapshot";
import { EmptyState } from "@/shared/components/EmptyState";
import { PorEtapa } from "@/shared/components/etapa/PorEtapa";
import { SoloEn } from "@/shared/components/etapa/SoloEn";
import { PageHero } from "@/shared/components/PageHero";
import { CompetitionLayoutFallback } from "@/shared/components/competition/CompetitionLayout";
import { CalendarExplorer, ExplorerFromUrl } from "../components/explorer/CalendarExplorer";

/**
 * Calendario y resultados. Con servidor arma un modelo por etapa con los parámetros de la
 * petición; en la copia estática (`params` nulo) viaja el torneo terminado y el navegador lo
 * recorta a la etapa con el mismo modelo y la misma presentación.
 */
export const CalendarView = async ({ params }: { params: ExplorerRaw | null }) => {
  const t = await getT();
  const hero = <PageHero crumbs={[crumb(t, "home", "nav.home"), { label: t("calendar.title") }]} title={t("calendar.title")} />;

  // Sin contenido se conserva el título y solo cambia el cuerpo (regla 2).
  const pending = (
    <div className="pb-6">
      <div className="mb-10 md:mb-14">{hero}</div>
      <Container>
        <div className="rounded-container border border-border-soft bg-surface">
          <EmptyState message={t("calendar.programPending")} />
        </div>
      </Container>
    </div>
  );

  if (!params) {
    return (
      <>
        <SoloEn etapas={["sin-contenido"]}>{pending}</SoloEn>
        <div data-etapa-oculta="sin-contenido" className="contents">
          <Suspense fallback={<CompetitionLayoutFallback hero={hero} />}>
            <ExplorerFromUrl hero={hero} data={competitionSnapshot({}, "despues")} />
          </Suspense>
        </div>
      </>
    );
  }
  return (
    <PorEtapa
      clave={(etapa) => etapa}
      vista={(etapa) =>
        etapa === "sin-contenido" ? pending : <CalendarExplorer hero={hero} model={buildExplorerModel(datosDe(etapa), params, etapa)} />
      }
    />
  );
};
