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
    DELEGATIONS.map((d) => [d.id, { delegationId: d.id, gold: 0, silver: 0, bronze: 0, total: 0 }]),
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
