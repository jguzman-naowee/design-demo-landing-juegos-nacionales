import { hasSportPictogram } from "@/components/UX-UI/SportIcon/SportPictogram";
import { Suspense } from "react";
import { content } from "@/content/services";
import { getT } from "@/i18n/server";
import { PageHero } from "@/shared/components/PageHero";
import { ManualRow } from "../components/ManualRow";
import { SportEntryCard } from "../components/SportEntryCard";
import { SportsHubBody, type SportsHubData, SportsHubFromUrl } from "../components/SportsHubBody";
import { buildSportEntries, parseSportsQuery, type SportsRawParams } from "../sportsCatalog";
import { crumb } from "@/config/routes";

// Tope holgado: la vista filtra en memoria todos los instructivos, no una página.
const ALL_MANUALS = 500;

/**
 * `/deportes`: pictogramas, manuales y programación de cada deporte en una sola
 * página, con la organización de Ciclo Olímpico. Con servidor filtra con los
 * parámetros de la petición; en la copia estática (`params` nulo), el navegador.
 */
export const SportsHubView = async ({ params }: { params: SportsRawParams | null }) => {
  const t = await getT();
  const manuals = await content.listDocuments({ group: "instructivos", limit: ALL_MANUALS });
  const entries = buildSportEntries(manuals.items);
  const withManual = entries.filter((entry) => entry.manual);

  // Las tarjetas sin foto ni pictograma oficial se ocultan (DC-036); la lista de manuales no.
  const sports = entries.filter((entry) => entry.pictogram || hasSportPictogram(entry.competitionId ?? entry.key));
  const data: SportsHubData = {
    sports,
    manuals: withManual,
    cards: Object.fromEntries(sports.map((entry) => [entry.key, <SportEntryCard key={entry.key} entry={entry} />])),
    rows: Object.fromEntries(withManual.map((entry) => [entry.key, <ManualRow key={entry.key} entry={entry} />])),
    paralympic: entries.some((entry) => entry.paralympic),
  };

  return (
    <>
      <PageHero
        crumbs={[crumb(t, "home", "nav.home"), { label: t("sportsHub.title") }]}
        title={t("sportsHub.titleStrong")}
        titleLight={t("sportsHub.titleLight")}
        description={t("sportsHub.body")}
      />
      {params ? (
        <SportsHubBody query={parseSportsQuery(params)} data={data} />
      ) : (
        <Suspense fallback={<div className="min-h-screen" />}>
          <SportsHubFromUrl data={data} />
        </Suspense>
      )}
    </>
  );
};
