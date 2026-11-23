import { Suspense } from "react";
import { SportPictogram } from "@/components/UX-UI/SportIcon/SportPictogram";
import { crumb } from "@/config/routes";
import { content } from "@/content/services";
import { getT } from "@/i18n/server";
import { buildSportModel } from "@/modules/competition/calendarModel";
import { competition, listEvents, listSessions } from "@/modules/competition/queries";
import type { RawParams } from "@/modules/competition/selectors";
import { competitionSnapshot } from "@/modules/competition/snapshot";
import type { Sport } from "@/modules/competition/types";
import { SportLinks } from "@/modules/documents/components/SportLinks";
import { buildSportEntries } from "@/modules/documents/sportsCatalog";
import { PageHero } from "@/shared/components/PageHero";
import { CompetitionLayoutFallback } from "@/shared/components/competition/CompetitionLayout";
import { SportBody, SportFromUrl } from "../components/SportBody";
import { SportExtras } from "../components/SportExtras";

/**
 * Programación de un deporte. Con servidor filtra aquí; en la copia estática
 * (`params` nulo) filtra el navegador con el mismo modelo y la misma presentación.
 */
export const SportView = async ({ sport, params }: { sport: Sport; params: RawParams | null }) => {
  const t = await getT();
  const total = listEvents({ sportId: sport.id }).length;
  const all = listSessions({ sportId: sport.id });
  const done = all.filter((s) => s.status === "finished").length;
  const plural = (key: string, count: number) =>
    t(`${key}.${count === 1 ? "one" : "other"}` as Parameters<typeof t>[0], { count });
  // Mismo cruce que `/deportes`: manual por `sportSlug` y, si existe, su PDF de modificaciones.
  const manuals = await content.listDocuments({ group: "instructivos", limit: 500 });
  const entry = buildSportEntries(manuals.items).find((item) => item.key === sport.id);

  const hero = (
    <PageHero
      crumbs={[crumb(t, "home", "nav.home"), crumb(t, "sports"), { label: sport.name }]}
      title={sport.name}
      description={[
        t(sport.kind === "team" ? "sports.team" : "sports.individual"),
        sport.paralympic && t("sports.paralympic"),
        total > 0 && plural("competition.events", total),
        total > 0 && t("sports.progress", { done, total: all.length }),
      ].filter(Boolean).join(" · ")}
    />
  );
  // Pictograma y manuales quedan fuera del hero: son piezas para fondo claro.
  const header = (
    <div className="flex flex-wrap items-center gap-5">
      <span className="flex size-20 shrink-0 items-center justify-center sm:size-24">
        <SportPictogram sportId={sport.id} name={sport.name} size={96} className="size-18 text-ink-soft sm:size-22" />
      </span>
      {entry?.manual && (
        <div role="group" aria-label={t("sports.manuals")}>
          <SportLinks entry={entry} schedule={false} />
        </div>
      )}
    </div>
  );

  const body = !params ? (
    <Suspense fallback={<CompetitionLayoutFallback hero={hero} header={header} />}>
      <SportFromUrl sportId={sport.id} hero={hero} header={header} data={competitionSnapshot(sport.id)} />
    </Suspense>
  ) : (
    <SportBody sportId={sport.id} hero={hero} header={header} model={buildSportModel(competition, sport.id, params)} />
  );
  return (
    <>
      {body}
      <SportExtras sport={sport} />
    </>
  );
};
