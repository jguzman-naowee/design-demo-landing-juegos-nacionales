import { DELEGATIONS } from "./catalog";
import { EVENTS, MEDALS } from "./fixtures";
import type { Medal, MedalTableRow, MedalType } from "./types";

/**
 * Medallero por delegación. Incluye a todas, con ceros: antes de la primera
 * medalla la tabla existe, no desaparece. `sportId` filtra a un solo deporte.
 */
export const buildMedalTable = (sportId?: string, medals: Medal[] = MEDALS): MedalTableRow[] => {
  const eventSport = new Map(EVENTS.map((event) => [event.id, event.sportId]));

  const rows = new Map<string, MedalTableRow>(
    DELEGATIONS.map((d) => [
      d.id,
      { delegationId: d.id, gold: 0, silver: 0, bronze: 0, total: 0 },
    ]),
  );

  for (const medal of medals) {
    if (sportId && eventSport.get(medal.eventId) !== sportId) continue;
    const row = rows.get(medal.delegationId);
    if (!row) continue;
    row[medal.type] += 1;
    row.total += 1;
  }

  // Oros primero; ante empate, platas y luego bronces; al final, alfabético.
  return [...rows.values()].sort(
    (a, b) =>
      b.gold - a.gold ||
      b.silver - a.silver ||
      b.bronze - a.bronze ||
      a.delegationId.localeCompare(b.delegationId),
  );
};

/** Medallas de una delegación en una prueba. */
export interface MedalEventRow {
  eventId: string;
  sportId: string;
  name: string;
  category: string;
  gender: string;
  gold: number;
  silver: number;
  bronze: number;
  /** Quién ganó cada medalla: el deportista, o sin `athleteId` si fue el conjunto. */
  winners: { type: MedalType; athleteId?: string }[];
}

/**
 * Medallas de cada delegación, por prueba. En individuales cuenta cada
 * deportista; en conjunto, la delegación. Solo salen las pruebas con medalla.
 */
export const buildMedalsByEvent = (medals: Medal[] = MEDALS): Map<string, MedalEventRow[]> => {
  const events = new Map(EVENTS.map((event) => [event.id, event]));
  const byDelegation = new Map<string, Map<string, MedalEventRow>>();

  for (const medal of medals) {
    const event = events.get(medal.eventId);
    if (!event) continue;
    const rows = byDelegation.get(medal.delegationId) ?? new Map();
    const row: MedalEventRow = rows.get(event.id) ?? {
      eventId: event.id,
      sportId: event.sportId,
      name: event.name,
      category: event.category,
      gender: event.gender,
      gold: 0,
      silver: 0,
      bronze: 0,
      winners: [],
    };
    row[medal.type] += 1;
    row.winners.push({ type: medal.type, athleteId: medal.athleteId });
    rows.set(event.id, row);
    byDelegation.set(medal.delegationId, rows);
  }

  return new Map(
    [...byDelegation].map(([delegationId, rows]) => [
      delegationId,
      [...rows.values()],
    ]),
  );
};

/** Medallas de una delegación por deporte; mismo orden que el medallero (oros, platas, bronces). */
export const medalsBySportOfDelegation = (delegationId: string, medals: Medal[] = MEDALS): (Omit<MedalTableRow, "delegationId"> & { sportId: string })[] => {
  const eventSport = new Map(EVENTS.map((event) => [event.id, event.sportId]));
  const rows = new Map<string, Omit<MedalTableRow, "delegationId"> & { sportId: string }>();
  for (const medal of medals) {
    const sportId = eventSport.get(medal.eventId);
    if (medal.delegationId !== delegationId || !sportId) continue;
    const row = rows.get(sportId) ?? { sportId, gold: 0, silver: 0, bronze: 0, total: 0 };
    row[medal.type] += 1;
    row.total += 1;
    rows.set(sportId, row);
  }
  return [...rows.values()].sort((a, b) => b.gold - a.gold || b.silver - a.silver || b.bronze - a.bronze);
};

/** Puesto de la delegación en el medallero general; sin medallas no tiene puesto. */
export const medalRankOf = (delegationId: string, medals: Medal[] = MEDALS): number | undefined => {
  const table = buildMedalTable(undefined, medals);
  const index = table.findIndex((row) => row.delegationId === delegationId);
  return index >= 0 && table[index].total > 0 ? index + 1 : undefined;
};
