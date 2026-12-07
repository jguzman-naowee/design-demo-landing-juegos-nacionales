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
import { datosDe } from "@/modules/competition/porEtapa";
import type { Etapa } from "@/modules/competition/etapa";
import type { Medal } from "@/modules/competition/types";
import { EmptyState } from "@/shared/components/EmptyState";
import { PorEtapa } from "@/shared/components/etapa/PorEtapa";
import { PageHero } from "@/shared/components/PageHero";
import { MedalPodium } from "../components/MedalPodium";
import {
  MedalTable,
  type MedalRow,
  type MedalSport,
} from "../components/MedalTable";
import type { MedalSportRow } from "../components/MedalSportTable";
import { crumb } from "@/config/routes";

/**
 * Medallas de cada delegación por deporte y, dentro de cada deporte, por prueba.
 * Se calcula una vez por petición (la página es estática).
 */
const sportBreakdown = (medals: Medal[]) => {
  const events = buildMedalsByEvent(medals);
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

/**
 * Puesto con empates: dos delegaciones con las mismas medallas comparten número.
 * `conCeros` deja entrar a las que no tienen medallas (puesto 0, sin número en la tabla).
 */
const toRows = (medals: Medal[], conCeros = false): MedalRow[] => {
  const bySport = sportBreakdown(medals);
  let previous: string | undefined;
  let rank = 0;

  // Por defecto solo las delegaciones con medallas: sin ninguna, no entran en la tabla.
  return buildMedalTable(undefined, medals)
    .filter((row) => conCeros || row.total > 0)
    .flatMap((row, index) => {
      const delegation = getFinalDelegation(row.delegationId);
      if (!delegation) return [];
      const key = `${row.gold}-${row.silver}-${row.bronze}`;
      if (key !== previous) rank = index + 1;
      previous = key;
      return [
        {
          rank: row.total > 0 ? rank : 0,
          slug: delegation.slug,
          name: delegation.name,
          initials: delegation.initials,
          gold: row.gold,
          silver: row.silver,
          bronze: row.bronze,
          total: row.total,
          sports: bySport.get(row.delegationId) ?? [],
        },
      ];
    });
};

/** Las mismas medallas invertidas: por deporte y, dentro, las delegaciones que las ganaron. */
const toSportRows = (rows: MedalRow[]): MedalSportRow[] => {
  const bySport = new Map<string, MedalSportRow>();
  for (const row of rows) {
    for (const item of row.sports) {
      const entry = bySport.get(item.id) ?? {
        id: item.id,
        name: item.name,
        pictogram: item.pictogram,
        gold: 0,
        silver: 0,
        bronze: 0,
        total: 0,
        delegations: [],
      };
      entry.gold += item.gold;
      entry.silver += item.silver;
      entry.bronze += item.bronze;
      entry.total += item.gold + item.silver + item.bronze;
      entry.delegations.push({
        rank: 0,
        slug: row.slug,
        name: row.name,
        initials: row.initials,
        gold: item.gold,
        silver: item.silver,
        bronze: item.bronze,
      });
      bySport.set(item.id, entry);
    }
  }
  // Puesto con empates, como en la tabla por delegación: oro, plata y bronce.
  const order = (a: MedalSportRow["delegations"][number], b: MedalSportRow["delegations"][number]) =>
    b.gold - a.gold || b.silver - a.silver || b.bronze - a.bronze;
  return [...bySport.values()]
    .map((entry) => {
      const sorted = [...entry.delegations].sort((a, b) => order(a, b) || a.name.localeCompare(b.name, "es"));
      return {
        ...entry,
        delegations: sorted.map((item, index) => ({
          ...item,
          rank: index > 0 && order(sorted[index - 1], item) === 0 ? 0 : index + 1,
        })),
      };
    })
    .map((entry) => ({
      ...entry,
      // Un empate hereda el puesto de quien lo abrió.
      delegations: entry.delegations.map((item, index, list) => ({
        ...item,
        rank: item.rank || list[index - 1].rank,
      })),
    }))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, "es"));
};

/**
 * Medallero de la final. Datos de ejemplo del modelo de competencia: la tabla
 * se deriva de las medallas, no se escribe a mano. Cada etapa pinta lo suyo:
 * nada cargado, delegaciones en cero, parciales o medallero final.
 */
export const MedalleroView = async () => {
  const t = await getT();
  const labels = {
    gold: t("medals.type.gold"),
    silver: t("medals.type.silver"),
    bronze: t("medals.type.bronze"),
  };

  const cuerpo = (etapa: Etapa) => {
    // Sin nada cargado el encabezado se conserva y el cuerpo es el estado vacío.
    if (etapa === "sin-contenido") {
      return (
        <EmptyState className="mt-6" message={t("medals.noneLoaded")} />
      );
    }

    const rows = toRows(datosDe(etapa).medals, etapa === "antes");
    const podium = rows.filter((row) => row.total > 0).slice(0, 3);

    return (
      <>
        {etapa === "antes" ? (
          <EmptyState
            className="mt-6"
            message={t("medals.notStarted")}
            action={
              <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-xs text-neutral-600">
                {t("medals.exampleData")}
              </span>
            }
          />
        ) : podium.length === 0 ? (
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
          <MedalTable rows={rows} sportRows={toSportRows(rows)} />
        </Suspense>
      </>
    );
  };

  return (
    <>
    <PageHero
      crumbs={[crumb(t, "home", "nav.home"), { label: t("medals.crumb") }]}
      title={t("medals.title")}
      description={t("medals.podium")}
    />
    <Container className="pt-10 pb-12 md:pt-14 md:pb-32">
      {/* Las cuatro etapas difieren: cada una tiene su variante. */}
      <PorEtapa clave={(etapa) => etapa} vista={cuerpo} />
    </Container>
    </>
  );
};
