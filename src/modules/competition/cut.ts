import { diaDeEtapa, type Etapa } from "./etapa";
import type { CompetitionEvent, Medal, Session, SessionResult, SessionStatus } from "./types";

// Puro y seguro para el navegador: parte del torneo terminado y lo recorta al día de cada etapa.

const GROUPS_LAST_DAY = 3;
// Lo que se conoce de una prueba individual mientras se juega: los 4 primeros.
const PARTIAL_RANKING = 4;
const EXAMPLE_PLANILLA = { url: "/planillas/planilla-ejemplo.pdf", nombre: "Planilla oficial" };

const statusAt = (day: number, cut: number): SessionStatus => (day < cut ? "finished" : day === cut ? "live" : "scheduled");

/** Programación a esa etapa. Los cruces de eliminatoria no existen hasta cerrar los grupos. */
export const cutSessions = (sessions: Session[], etapa: Etapa): Session[] => {
  const cut = diaDeEtapa(etapa);
  return sessions.map((s) => {
    const { sides, ...rest } = s;
    const known = sides && (s.round === "Grupos" || cut > GROUPS_LAST_DAY);
    return { ...rest, status: statusAt(s.day, cut), ...(known && { sides }) };
  });
};

/** Resultados a esa etapa: lo de días anteriores, completo; el día en juego, parcial y provisional. */
export const cutResults = (results: SessionResult[], sessions: Session[], etapa: Etapa): SessionResult[] => {
  const cut = diaDeEtapa(etapa);
  const byId = new Map(sessions.map((s) => [s.id, s]));
  const kept = results.flatMap((result): SessionResult[] => {
    const session = byId.get(result.sessionId);
    if (!session || session.day > cut) return [];
    if (session.day < cut) return [{ ...result, provisional: false }];
    if (result.kind === "ranking") {
      return [{ ...result, provisional: true, entries: result.entries.slice(0, PARTIAL_RANKING) }];
    }
    return [{
      ...result,
      provisional: true,
      home: { ...result.home, score: Math.floor(result.home.score / 2) },
      away: { ...result.away, score: Math.floor(result.away.score / 2) },
    }];
  });
  // PROVISIONAL: una planilla de ejemplo en la primera final cerrada.
  const finals = new Set(sessions.filter((s) => s.round === "Final").map((s) => s.id));
  const first = kept.find((r) => !r.provisional && finals.has(r.sessionId));
  return kept.map((r) => (r === first ? { ...r, planilla: EXAMPLE_PLANILLA } : r));
};

/** Medallas que salen de las finales y los terceros puestos ya terminados. */
export const medalsOf = (results: SessionResult[], sessions: Session[], events: CompetitionEvent[]): Medal[] => {
  const medals: Medal[] = [];
  const byId = new Map(sessions.map((session) => [session.id, session]));
  const byEvent = new Map(events.map((event) => [event.id, event]));

  for (const result of results) {
    if (result.provisional) continue;
    const session = byId.get(result.sessionId)!;
    const event = byEvent.get(session.eventId)!;
    if (!event.awardsMedals) continue;

    if (result.kind === "ranking") {
      if (session.round !== "Final") continue;
      const types = ["gold", "silver", "bronze"] as const;
      for (const entry of result.entries.filter((e) => e.position <= 3)) {
        medals.push({ eventId: event.id, delegationId: entry.delegationId, athleteId: entry.athleteId, type: types[entry.position - 1] });
      }
    } else if (session.round === "Final" || session.round === "Tercer puesto") {
      const homeWins = result.home.score > result.away.score;
      const [winner, loser] = homeWins ? [result.home, result.away] : [result.away, result.home];
      if (session.round === "Final") {
        medals.push(
          { eventId: event.id, delegationId: winner.delegationId, type: "gold" },
          { eventId: event.id, delegationId: loser.delegationId, type: "silver" },
        );
      } else {
        medals.push({ eventId: event.id, delegationId: winner.delegationId, type: "bronze" });
      }
    }
  }
  return medals;
};
