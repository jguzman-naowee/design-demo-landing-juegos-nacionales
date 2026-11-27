import { Suspense } from "react";
import { Container } from "@/components/UX-UI/Container";
import { getT } from "@/i18n/server";
import {
  getAthlete,
  getFinalDelegation,
  getSport,
  pictogramOfSport,
} from "@/modules/competition/lookups";
import {
  buildMedalsByEvent,
  buildMedalTable,
} from "@/modules/competition/medals";
import { EmptyState } from "@/shared/components/EmptyState";
import { PageHero } from "@/shared/components/PageHero";
import { MedalPodium } from "../components/MedalPodium";
import {
  MedalTable,
  type MedalRow,
  type MedalSport,
} from "../components/MedalTable";
import { crumb } from "@/config/routes";

/**
 * Medallas de cada delegación por deporte y, dentro de cada deporte, por prueba.
 * Se calcula una vez por petición (la página es estática).
 */
const sportBreakdown = () => {
  const events = buildMedalsByEvent();
  const result = new Map<string, MedalSport[]>();

  for (const [delegationId, rows] of events) {
    const sports = new Map<string, MedalSport>();
    for (const row of rows) {
      const sport = getSport(row.sportId);
      if (!sport) continue;
      const entry: MedalSport = sports.get(sport.id) ?? {
        id: sport.id,
        name: sport.name,
        pictogram: pictogramOfSport(sport.id),
        gold: 0,
        silver: 0,
        bronze: 0,
        events: [],
      };
      entry.gold += row.gold;
      entry.silver += row.silver;
      entry.bronze += row.bronze;
      entry.events.push({
        id: row.eventId,
        name: row.name,
        tags: [row.gender, row.category],
        gold: row.gold,
        silver: row.silver,
        bronze: row.bronze,
        winners: row.winners.map((winner) => ({
          type: winner.type,
          name: winner.athleteId
            ? (getAthlete(winner.athleteId)?.name ?? winner.athleteId)
            : undefined,
          athleteId: winner.athleteId,
        })),
      });
      sports.set(sport.id, entry);
    }
    // Los deportes con más medallas primero.
    result.set(
      delegationId,
      [...sports.values()].sort(
        (a, b) =>
          b.gold + b.silver + b.bronze - (a.gold + a.silver + a.bronze) ||
          a.name.localeCompare(b.name),
      ),
    );
  }
  return result;
};

/** Puesto con empates: dos delegaciones con las mismas medallas comparten número. */
const toRows = (sportId?: string): MedalRow[] => {
  const bySport = sportBreakdown();
  let previous: string | undefined;
  let rank = 0;

  // Solo las delegaciones con medallas: sin ninguna, no entran en la tabla.
  return buildMedalTable(sportId)
    .filter((row) => row.total > 0)
    .flatMap((row, index) => {
      const delegation = getFinalDelegation(row.delegationId);
      if (!delegation) return [];
      const key = `${row.gold}-${row.silver}-${row.bronze}`;
      if (key !== previous) rank = index + 1;
      previous = key;
      return [
        {
          rank,
          slug: delegation.slug,
          name: delegation.name,
          initials: delegation.initials,
          gold: row.gold,
          silver: row.silver,
          bronze: row.bronze,
          total: row.total,
          sports: (bySport.get(row.delegationId) ?? []).filter(
            (item) => !sportId || item.id === sportId,
          ),
        },
      ];
    });
};

/**
 * Medallero de la final. Datos de ejemplo del modelo de competencia: la tabla
 * se deriva de las medallas, no se escribe a mano.
 */
export const MedalleroView = async () => {
  const t = await getT();

  const rows = toRows();
  const podium = rows.slice(0, 3);
  const labels = {
    gold: t("medals.type.gold"),
    silver: t("medals.type.silver"),
    bronze: t("medals.type.bronze"),
  };

  return (
    <>
    <PageHero
      crumbs={[crumb(t, "home", "nav.home"), { label: t("medals.crumb") }]}
      title={t("medals.title")}
      description={t("medals.podium")}
    />
    <Container className="pt-10 pb-12 md:pt-14 md:pb-32">

      {/* Sin medallas todavía, el encabezado se conserva y el cuerpo es el
          estado vacío. */}
      {podium.length === 0 ? (
        <EmptyState className="mt-6" message={t("medals.noneYet")} />
      ) : (
        <MedalPodium
          rows={podium}
          labels={labels}
          medalsSuffix={(total) =>
            t(total === 1 ? "medals.countOne" : "medals.count")
          }
        />
      )}

      <hr className="mt-12 border-border-soft" />

      <Suspense fallback={<div className="mt-8 h-64" />}>
        <MedalTable rows={rows} />
      </Suspense>
    </Container>
    </>
  );
};
