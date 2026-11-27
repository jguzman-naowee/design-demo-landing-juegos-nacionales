import { Suspense } from "react";
import { crumb } from "@/config/routes";
import { getT } from "@/i18n/server";
import { buildExplorerModel, type ExplorerRaw } from "@/modules/competition/explorerModel";
import { competition } from "@/modules/competition/queries";
import { competitionSnapshot } from "@/modules/competition/snapshot";
import { PageHero } from "@/shared/components/PageHero";
import { CompetitionLayoutFallback } from "@/shared/components/competition/CompetitionLayout";
import { CalendarExplorer, ExplorerFromUrl } from "../components/explorer/CalendarExplorer";

/**
 * Calendario y resultados. Con servidor arma el modelo aquí, con los parámetros
 * de la petición; en la copia estática (`params` nulo) lo arma el navegador con
 * el mismo modelo y la misma presentación.
 */
export const CalendarView = async ({ params }: { params: ExplorerRaw | null }) => {
  const t = await getT();
  const hero = <PageHero crumbs={[crumb(t, "home", "nav.home"), { label: t("calendar.title") }]} title={t("calendar.title")} />;

  if (!params) {
    return (
      <Suspense fallback={<CompetitionLayoutFallback hero={hero} />}>
        <ExplorerFromUrl hero={hero} data={competitionSnapshot()} />
      </Suspense>
    );
  }
  const model = buildExplorerModel(competition, params);
  return <CalendarExplorer hero={hero} model={model} />;
};
