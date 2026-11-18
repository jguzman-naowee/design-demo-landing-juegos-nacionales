import { makeRandom } from "@/lib/seeded-random";
import { ATHLETES } from "@/modules/athletes/fixtures";
import { DELEGATIONS, SPORTS, VENUES, delegationIdOf } from "./catalog";
import type {
  CompetitionEvent,
  Medal,
  RankingEntry,
  Session,
  SessionResult,
  SessionStatus,
} from "./types";

// Final de ejemplo: todo inventado y determinista. Se reemplaza por la API de la
// suite. Corte de la foto: lo anterior al día 4 terminó, el día 4 está en juego.
export const CURRENT_DAY = 4;
export const FINAL_DAYS = 6;

// Pruebas por deporte individual; cada una se juega en ambas ramas.
const INDIVIDUAL_EVENTS: Record<string, string[]> = {
  ajedrez: ["Individual"],
  atletismo: ["100 m", "800 m", "Salto largo", "Lanzamiento de bala"],
  "para-atletismo": ["100 m", "Lanzamiento de bala"],
  boxeo: ["Peso ligero", "Peso welter"],
  ciclismo: ["Ruta", "Contrarreloj"],
  judo: ["-60 kg", "-73 kg"],
  "levantamiento-de-pesas": ["-67 kg", "-81 kg"],
  natacion: ["50 m libre", "100 m espalda"],
  "para-natacion": ["50 m libre"],
  patinaje: ["500 m", "Fondo 10 km"],
  "tenis-de-mesa": ["Individual"],
};

const GENDERS = ["Femenino", "Masculino"] as const;

const markKind = (sportId: string, eventName: string) => {
  if (/salto|lanzamiento/i.test(eventName)) return "distance";
  if (sportId === "levantamiento-de-pesas") return "weight";
  if (["atletismo", "para-atletismo", "natacion", "para-natacion", "ciclismo", "patinaje"].includes(sportId)) return "time";
  return null;
};

// Rango de goles, puntos o sets de un partido, por deporte de conjunto.
const SCORE_RANGE: Record<string, [min: number, spread: number]> = {
  baloncesto: [62, 30],
  "baloncesto-3x3": [14, 8],
  futbol: [0, 4],
  "futbol-sala": [1, 6],
  goalball: [2, 8],
  voleibol: [0, 3],
  "voleibol-sentado": [0, 3],
};

const statusOf = (day: number): SessionStatus =>
  day < CURRENT_DAY ? "finished" : day === CURRENT_DAY ? "live" : "scheduled";

const venueOf = (sportId: string) =>
  VENUES.find((venue) => venue.sportIds.includes(sportId))!.id;

const build = () => {
  const next = makeRandom(1622);
  const events: CompetitionEvent[] = [];
  const sessions: Session[] = [];
  const results: SessionResult[] = [];

  const athletesOf = (sportId: string, gender: string) => {
    const sportName = SPORTS.find((sport) => sport.id === sportId)!.name;
    return ATHLETES.filter((a) => a.sport === sportName && a.gender === gender);
  };

  const pad = (n: number) => String(n).padStart(2, "0");
  const timeOf = (n: number) => `${pad(8 + (n % 9))}:${n % 2 ? "30" : "00"}`;

  const addSession = (eventId: string, sportId: string, day: number, round: string): Session => {
    const session: Session = {
      id: `s${sessions.length + 1}`,
      eventId,
      venueId: venueOf(sportId),
      day,
      time: timeOf(sessions.length),
      round,
      status: statusOf(day),
    };
    sessions.push(session);
    return session;
  };

  const mark = (kind: ReturnType<typeof markKind>, position: number): string | undefined => {
    if (kind === "time") return `1:${pad(50 + position)}.${pad(next(100))}`;
    if (kind === "distance") return `${(7.4 - position * 0.21).toFixed(2)} m`;
    if (kind === "weight") return `${190 - position * 6} kg`;
    return undefined;
  };

  for (const sport of SPORTS) {
    for (const gender of GENDERS) {
      if (sport.kind === "individual") {
        for (const name of INDIVIDUAL_EVENTS[sport.id]) {
          const event: CompetitionEvent = {
            id: `e${events.length + 1}`,
            sportId: sport.id,
            name,
            gender,
            awardsMedals: true,
          };
          const pool = athletesOf(sport.id, gender);
          if (pool.length < 3) continue;
          events.push(event);
          const session = addSession(event.id, sport.id, 1 + (events.length % FINAL_DAYS), "Final");
          if (session.status !== "finished") continue;

          const start = next(pool.length);
          const seen = new Set<string>();
          const entries: RankingEntry[] = [];
          for (let i = 0; entries.length < Math.min(8, pool.length) && i < pool.length; i += 1) {
            const athlete = pool[(start + i * 7) % pool.length];
            if (seen.has(athlete.id)) continue;
            seen.add(athlete.id);
            const position = entries.length + 1;
            entries.push({
              athleteId: athlete.id,
              delegationId: delegationIdOf(athlete.department),
              position,
              mark: mark(markKind(sport.id, name), position),
            });
          }
          results.push({ kind: "ranking", sessionId: session.id, entries });
        }
      } else {
        const event: CompetitionEvent = {
          id: `e${events.length + 1}`,
          sportId: sport.id,
          name: "Torneo",
          gender,
          awardsMedals: true,
        };
        const teams = [...new Set(athletesOf(sport.id, gender).map((a) => delegationIdOf(a.department)))];
        if (teams.length < 6) continue;
        events.push(event);

        // 3 jornadas de grupos, tercer puesto y final.
        const rounds: [string, number][] = [
          ["Grupos", 1], ["Grupos", 2], ["Grupos", 3], ["Tercer puesto", 5], ["Final", 6],
        ];
        rounds.forEach(([round, day], index) => {
          const session = addSession(event.id, sport.id, day, round);
          if (session.status !== "finished") return;
          const home = teams[(index * 2) % teams.length];
          const away = teams[(index * 2 + 1 + next(3)) % teams.length];
          const [min, spread] = SCORE_RANGE[sport.id];
          let homeScore = min + next(spread);
          const awayScore = min + next(spread);
          if (homeScore === awayScore) homeScore += 1;
          results.push({
            kind: "match",
            sessionId: session.id,
            home: { delegationId: home, score: homeScore },
            away: { delegationId: away, score: awayScore },
          });
        });
      }
    }
  }

  return { events, sessions, results };
};

const BUILT = build();

export const EVENTS: CompetitionEvent[] = BUILT.events;
export const SESSIONS: Session[] = BUILT.sessions;
export const RESULTS: SessionResult[] = BUILT.results;

/** Medallas que salen de las finales ya terminadas. */
export const MEDALS: Medal[] = (() => {
  const medals: Medal[] = [];
  for (const result of RESULTS) {
    const session = SESSIONS.find((s) => s.id === result.sessionId)!;
    const event = EVENTS.find((e) => e.id === session.eventId)!;
    if (!event.awardsMedals) continue;

    if (result.kind === "ranking") {
      const types = ["gold", "silver", "bronze"] as const;
      for (const entry of result.entries.filter((e) => e.position <= 3)) {
        medals.push({
          eventId: event.id,
          delegationId: entry.delegationId,
          athleteId: entry.athleteId,
          type: types[entry.position - 1],
        });
      }
    } else if (session.round === "Final") {
      const homeWins = result.home.score > result.away.score;
      medals.push(
        { eventId: event.id, delegationId: (homeWins ? result.home : result.away).delegationId, type: "gold" },
        { eventId: event.id, delegationId: (homeWins ? result.away : result.home).delegationId, type: "silver" },
      );
    } else if (session.round === "Tercer puesto") {
      const homeWins = result.home.score > result.away.score;
      medals.push({ eventId: event.id, delegationId: (homeWins ? result.home : result.away).delegationId, type: "bronze" });
    }
  }
  return medals;
})();

export { DELEGATIONS };
