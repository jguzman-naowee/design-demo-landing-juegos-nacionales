import { hasSportPictogram } from "@/components/UX-UI/SportIcon/SportPictogram";
import { Suspense } from "react";
import { Container } from "@/components/UX-UI/Container";
import { content } from "@/content/services";
import { getT } from "@/i18n/server";
import { EmptyState } from "@/shared/components/EmptyState";
import { SoloEn } from "@/shared/components/etapa/SoloEn";
import { PageHero } from "@/shared/components/PageHero";
import { ManualCard, ManualRow } from "../components/ManualRow";
import { SportsHubBody, type SportsHubData, SportsHubFromUrl } from "../components/SportsHubBody";
import { buildSportEntries, parseSportsQuery, type SportsRawParams } from "../sportsCatalog";
import { crumb } from "@/config/routes";
import { listDelegations } from "@/modules/competition/queries";

// Tope holgado: la vista filtra en memoria todos los instructivos, no una página.
const ALL_MANUALS = 500;

/**
 * `/deportes`: tabla (tarjetas por debajo de `lg`) con pictograma, manual y programación de cada deporte.
 * Con servidor filtra con los parámetros de la petición; en la copia estática (`params` nulo), el navegador.
 */
export const SportsHubView = async ({
  params,
  vaciaSinContenido = false,
}: {
  params: SportsRawParams | null;
  /** Con `sin-contenido`, cambia el listado por un estado vacío; `/reglamento` no lo pide. */
  vaciaSinContenido?: boolean;
}) => {
  const t = await getT();
  const manuals = await content.listDocuments({ group: "instructivos", limit: ALL_MANUALS });
  const entries = buildSportEntries(manuals.items);
  // Los deportes sin foto ni pictograma oficial se ocultan (DC-036).
  const sports = entries.filter((entry) => entry.pictogram || hasSportPictogram(entry.competitionId ?? entry.key));
  const data: SportsHubData = {
    sports,
    rows: Object.fromEntries(sports.map((entry) => [entry.key, <ManualRow key={entry.key} entry={entry} />])),
    cards: Object.fromEntries(sports.map((entry) => [entry.key, <ManualCard key={entry.key} entry={entry} />])),
    paralympic: entries.some((entry) => entry.paralympic),
    delegations: listDelegations().map((d) => ({ value: d.id, label: d.name })),
  };

  return (
    <>
      <PageHero
        crumbs={[crumb(t, "home", "nav.home"), { label: t("sportsHub.title") }]}
        title={t("sportsHub.titleStrong")}
        titleLight={t("sportsHub.titleLight")}
        description={t("sportsHub.body")}
      />
      {/* Sin contenido: encabezado conservado y cuerpo vacío, sin filtros que no filtran nada. */}
      {vaciaSinContenido && (
        <SoloEn etapas={["sin-contenido"]}>
          <Container className="mt-10 pb-20 md:mt-14">
            <EmptyState message={t("sportsHub.pending")} />
          </Container>
        </SoloEn>
      )}
      <div data-etapa-oculta={vaciaSinContenido ? "sin-contenido" : undefined} className="contents">
        {params ? (
          <SportsHubBody query={parseSportsQuery(params)} data={data} />
        ) : (
          <Suspense fallback={<div className="min-h-screen" />}>
            <SportsHubFromUrl data={data} />
          </Suspense>
        )}
      </div>
    </>
  );
};
