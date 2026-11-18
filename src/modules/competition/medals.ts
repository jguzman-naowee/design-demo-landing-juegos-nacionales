import { DELEGATIONS } from "./catalog";
import { EVENTS, MEDALS } from "./fixtures";
import type { MedalTableRow } from "./types";

/**
 * Medallero por delegación. Incluye a todas, con ceros: antes de la primera
 * medalla la tabla existe, no desaparece. `sportId` filtra a un solo deporte.
 */
export const buildMedalTable = (sportId?: string): MedalTableRow[] => {
  const eventSport = new Map(EVENTS.map((event) => [event.id, event.sportId]));

  const rows = new Map<string, MedalTableRow>(
    DELEGATIONS.map((d) => [
      d.id,
      { delegationId: d.id, gold: 0, silver: 0, bronze: 0, total: 0 },
    ]),
  );

  for (const medal of MEDALS) {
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
}

/**
 * Medallas de cada delegación, por prueba. En individuales cuenta cada
 * deportista; en conjunto, la delegación. Solo salen las pruebas con medalla.
 */
export const buildMedalsByEvent = (): Map<string, MedalEventRow[]> => {
  const events = new Map(EVENTS.map((event) => [event.id, event]));
  const byDelegation = new Map<string, Map<string, MedalEventRow>>();

  for (const medal of MEDALS) {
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
    };
    row[medal.type] += 1;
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
