import type { Etapa } from "./etapa";
import { datosDe } from "./porEtapa";
import type { StandingRow } from "./types";

/**
 * Tabla de posiciones de la fase de grupos de un deporte de conjunto.
 * Incluye a todas las delegaciones del grupo, con ceros antes de jugar.
 * Ordena por victorias y, ante empate, por diferencia de marcador.
 */
export const buildStandings = (eventId: string, etapa?: Etapa): StandingRow[] => {
  const { results, sessions } = datosDe(etapa);
  const groupSessions = sessions.filter((s) => s.eventId === eventId && s.round === "Grupos");
  const rows = new Map<string, StandingRow>();

  for (const session of groupSessions) {
    for (const id of session.sides ?? []) {
      if (!rows.has(id)) {
        rows.set(id, { delegationId: id, played: 0, won: 0, lost: 0, scoreFor: 0, scoreAgainst: 0 });
      }
    }
  }

  const sessionIds = new Set(groupSessions.map((s) => s.id));
  for (const result of results) {
    // Un partido en juego todavía no cuenta en la tabla.
    if (result.kind !== "match" || result.provisional || !sessionIds.has(result.sessionId)) continue;
    const sides: [typeof result.home, typeof result.away] = [result.home, result.away];
    sides.forEach((side, index) => {
      const other = sides[1 - index];
      const row = rows.get(side.delegationId)!;
      row.played += 1;
      row.scoreFor += side.score;
      row.scoreAgainst += other.score;
      if (side.score > other.score) row.won += 1;
      else row.lost += 1;
    });
  }

  return [...rows.values()].sort(
    (a, b) =>
      b.won - a.won ||
      b.scoreFor - b.scoreAgainst - (a.scoreFor - a.scoreAgainst) ||
      a.delegationId.localeCompare(b.delegationId),
  );
};
