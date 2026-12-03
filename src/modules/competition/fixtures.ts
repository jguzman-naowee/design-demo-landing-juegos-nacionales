import { makeRandom } from "@/lib/seeded-random";
import { ATHLETES } from "@/modules/athletes/fixtures";
import type { Athlete } from "@/modules/athletes/types";
import { SPORTS_BY_ARRIVAL, VENUES } from "./catalog";
import type {
  CompetitionEvent,
  Medal,
  Registration,
  Session,
  SessionResult,
  SessionStatus,
} from "./types";
import { CURRENT_DAY, FINAL_START_DATE } from "./constants";

// Final de ejemplo: todo inventado y determinista. Se reemplaza por la API de la suite.
export { CURRENT_DAY, FINAL_DAYS, FINAL_START_DATE } from "./constants";

const CATEGORIES = ["Juvenil", "Mayores"] as const;
const GENDERS = ["Femenino", "Masculino"] as const;

// Modalidad → pruebas, por deporte individual; cada prueba se juega en ambas ramas. Los que no
// están aquí tienen la modalidad «Única» con una sola prueba, «Individual».
const INDIVIDUAL_EVENTS: Record<string, Record<string, string[]>> = {
  atletismo: { Pista: ["100 m", "800 m"], Campo: ["Salto largo", "Lanzamiento de bala"] },
  boxeo: { Única: ["Peso ligero", "Peso welter"] },
  "ciclismo-ruta": { Ruta: ["Ruta", "Contrarreloj"] },
  judo: { Shiai: ["-60 kg", "-73 kg"] },
  "levantamiento-pesas": { Individual: ["-67 kg", "-81 kg"] },
  lucha: { Libre: ["-65 kg"], Greco: ["-77 kg"] },
  "natacion-carreras": { Carreras: ["50 m libre", "100 m espalda"] },
  "patinaje-velocidad": { Velocidad: ["500 m", "Fondo 10 km"] },
};
const SINGLE_MODALITY = "Única";

// Rango de goles, puntos o sets de un partido, por deporte de conjunto.
const SCORE_RANGE: Record<string, [min: number, spread: number]> = {
  "baloncesto-5x5": [62, 30],
  "baloncesto-3x3": [14, 8],
  futbol: [0, 4],
  "futbol-sala": [1, 6],
  "futbol-salon": [1, 6],
  balonmano: [22, 14],
  "voleibol-coliseo": [0, 3],
  "voleibol-playa": [0, 3],
  "polo-acuatico": [6, 10],
  rugby: [10, 30],
  beisbol: [0, 10],
  sofbol: [0, 10],
};
const DEFAULT_SCORE: [number, number] = [10, 30];

const TIMED = new Set([
  "atletismo", "natacion-carreras", "natacion-aguas-abiertas", "ciclismo-ruta",
  "ciclismo-pista", "ciclismo-MTB", "ciclismo-BMX", "patinaje-velocidad",
  "canotaje-velocidad", "canotaje-slalom-y-kayak-cross", "triatlon",
]);

// Todos contra todos entre 4 delegaciones, repartido en 3 jornadas.
const ROUND_ROBIN: [home: number, away: number, day: number][] = [
  [0, 1, 1], [2, 3, 1], [0, 2, 2], [1, 3, 2], [0, 3, 3], [1, 2, 3],
];
const GROUPS_LAST_DAY = 3;

const markKind = (sportId: string, eventName: string) => {
  if (/salto|lanzamiento/i.test(eventName)) return "distance";
  if (sportId === "levantamiento-pesas") return "weight";
  if (TIMED.has(sportId)) return "time";
  return null;
};

const statusOf = (day: number): SessionStatus =>
  day < CURRENT_DAY ? "finished" : day === CURRENT_DAY ? "live" : "scheduled";

const dateOf = (day: number): string => {
  const date = new Date(`${FINAL_START_DATE}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + day - 1);
  return date.toISOString().slice(0, 10);
};

const venueOf = (sportId: string) =>
  VENUES.find((venue) => venue.sportIds.includes(sportId))!.id;

const pad = (n: number) => String(n).padStart(2, "0");

/** PROVISIONAL: deportes cuyas pruebas dan medalla sin color, hasta que el Ministerio los defina. */
const PLAIN_MEDAL_SPORTS = new Set(["hapkido", "tejo"]);

const build = () => {
  const next = makeRandom(1622);
  const events: CompetitionEvent[] = [];
  const sessions: Session[] = [];
  const registrations: Registration[] = [];
  const results: SessionResult[] = [];

  const shuffle = <T>(items: T[]): T[] => {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = next(i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  // Datos de ejemplo: Antioquia compite en todo y gana buena parte, para que el
  // medallero de la demo tenga un líder claro. No es una regla de la competencia.
  const FAVORITE = "antioquia";
  const favorFirst = <T extends { delegationId: string }>(items: T[]): T[] => {
    const index = items.findIndex((item) => item.delegationId === FAVORITE);
    if (index <= 0) return items;
    return [items[index], ...items.slice(0, index), ...items.slice(index + 1)];
  };

  const athletesOf = (sportId: string, gender: string) =>
    ATHLETES.filter((a) => a.sportId === sportId && a.gender === gender);

  const addSession = (
    eventId: string,
    sportId: string,
    day: number,
    round: string,
    sides?: [string, string],
  ): Session => {
    const session: Session = {
      id: `s${sessions.length + 1}`,
      eventId,
      venueId: venueOf(sportId),
      day,
      date: dateOf(day),
      time: `${pad(8 + (sessions.length % 9))}:${sessions.length % 2 ? "30" : "00"}`,
      round,
      status: statusOf(day),
      ...(sides && { sides }),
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

  // En juego: solo hay un avance parcial (los 4 primeros) y se marca provisional.
  const emitRanking = (session: Session, order: Athlete[], kind: ReturnType<typeof markKind>) => {
    if (session.status === "scheduled") return;
    const live = session.status === "live";
    results.push({
      kind: "ranking",
      sessionId: session.id,
      provisional: live,
      entries: (live ? order.slice(0, 4) : order).map((athlete, index) => ({
        athleteId: athlete.id,
        delegationId: athlete.delegationId,
        position: index + 1,
        mark: mark(kind, index + 1),
      })),
    });
  };

  const scorePair = (sportId: string): [number, number] => {
    const [min, spread] = SCORE_RANGE[sportId] ?? DEFAULT_SCORE;
    const home = min + next(spread);
    const away = min + next(spread);
    return home === away ? [home + 1, away] : [home, away];
  };

  const emitMatch = (session: Session, scores: [number, number]) => {
    if (session.status === "scheduled" || !session.sides) return;
    const live = session.status === "live";
    const [home, away] = live ? [Math.floor(scores[0] / 2), Math.floor(scores[1] / 2)] : scores;
    results.push({
      kind: "match",
      sessionId: session.id,
      provisional: live,
      home: { delegationId: session.sides[0], score: home },
      away: { delegationId: session.sides[1], score: away },
    });
  };

  for (const sport of SPORTS_BY_ARRIVAL) {
    for (const gender of GENDERS) {
      const pool = athletesOf(sport.id, gender);

      if (sport.kind === "individual") {
        const plan = Object.entries(INDIVIDUAL_EVENTS[sport.id] ?? { [SINGLE_MODALITY]: ["Individual"] }).flatMap(
          ([modality, names]) => names.map((name) => ({ modality, name })),
        );
        for (const { modality, name } of plan) {
          // Hasta 8 inscritos, de delegaciones distintas.
          const seen = new Set<string>();
          const registered: Athlete[] = [];
          for (const athlete of favorFirst(shuffle(pool))) {
            if (seen.has(athlete.delegationId)) continue;
            seen.add(athlete.delegationId);
            registered.push(athlete);
            if (registered.length === 8) break;
          }
          if (registered.length < 3) continue;

          const event: CompetitionEvent = {
            id: `e${events.length + 1}`,
            sportId: sport.id,
            modality,
            name,
            gender,
            category: CATEGORIES[events.length % 2],
            awardsMedals: !PLAIN_MEDAL_SPORTS.has(sport.id),
          };
          events.push(event);
          for (const athlete of registered) {
            registrations.push({ eventId: event.id, athleteId: athlete.id, delegationId: athlete.delegationId });
          }

          const kind = markKind(sport.id, name);
          const finalDay = 2 + (events.length % 5);
          const semiOrder = favorFirst(shuffle(registered));
          const hasSemi = registered.length >= 8;
          if (hasSemi) {
            emitRanking(addSession(event.id, sport.id, finalDay - 1, "Semifinal"), semiOrder, kind);
          }
          // A la final pasan los 6 mejores de la semifinal.
          const drawn = hasSemi ? shuffle(semiOrder.slice(0, 6)) : semiOrder;
          const finalists = next(10) < 7 ? favorFirst(drawn) : drawn;
          emitRanking(addSession(event.id, sport.id, finalDay, "Final"), finalists, kind);
        }
      } else {
        const departments = [...new Set(pool.map((a) => a.delegationId))];
        if (departments.length < 4) continue;
        const teams = (
          departments.includes(FAVORITE)
            ? [FAVORITE, ...shuffle(departments.filter((d) => d !== FAVORITE))]
            : shuffle(departments)
        ).slice(0, 4);

        const event: CompetitionEvent = {
          id: `e${events.length + 1}`,
          sportId: sport.id,
          modality: SINGLE_MODALITY,
          name: "Torneo",
          gender,
          category: CATEGORIES[events.length % 2],
          awardsMedals: !PLAIN_MEDAL_SPORTS.has(sport.id),
        };
        events.push(event);
        for (const athlete of pool.filter((a) => teams.includes(a.delegationId))) {
          registrations.push({ eventId: event.id, athleteId: athlete.id, delegationId: athlete.delegationId });
        }

        // Jornadas de grupos; la tabla se arma con lo ya jugado.
        const wins = new Map(teams.map((team) => [team, { won: 0, diff: 0 }]));
        for (const [home, away, day] of ROUND_ROBIN) {
          const scores = scorePair(sport.id);
          emitMatch(addSession(event.id, sport.id, day, "Grupos", [teams[home], teams[away]]), scores);
          const [winner, loser] = scores[0] > scores[1] ? [teams[home], teams[away]] : [teams[away], teams[home]];
          wins.get(winner)!.won += 1;
          wins.get(winner)!.diff += Math.abs(scores[0] - scores[1]);
          wins.get(loser)!.diff -= Math.abs(scores[0] - scores[1]);
        }

        // Quién llega a la final se sabe solo cuando terminan los grupos.
        const ranked = [...teams].sort(
          (a, b) => wins.get(b)!.won - wins.get(a)!.won || wins.get(b)!.diff - wins.get(a)!.diff,
        );
        const groupsDone = CURRENT_DAY > GROUPS_LAST_DAY;
        emitMatch(
          addSession(event.id, sport.id, 5, "Tercer puesto", groupsDone ? [ranked[2], ranked[3]] : undefined),
          scorePair(sport.id),
        );
        emitMatch(
          addSession(event.id, sport.id, 6, "Final", groupsDone ? [ranked[0], ranked[1]] : undefined),
          scorePair(sport.id),
        );
      }
    }
  }

  return { events, sessions, registrations, results };
};

const BUILT = build();

export const EVENTS: CompetitionEvent[] = BUILT.events;
export const SESSIONS: Session[] = BUILT.sessions;
export const REGISTRATIONS: Registration[] = BUILT.registrations;
// PROVISIONAL: una planilla de ejemplo en la primera final cerrada.
const EXAMPLE_PLANILLA = { url: "/planillas/planilla-ejemplo.pdf", nombre: "Planilla oficial" };
const withPlanilla = (() => {
  const finals = new Set(BUILT.sessions.filter((s) => s.round === "Final").map((s) => s.id));
  const first = BUILT.results.find((r) => !r.provisional && finals.has(r.sessionId));
  return (result: SessionResult): SessionResult => (result === first ? { ...result, planilla: EXAMPLE_PLANILLA } : result);
})();
export const RESULTS: SessionResult[] = BUILT.results.map(withPlanilla);

/** Medallas que salen de las finales y los terceros puestos ya terminados. */
export const MEDALS: Medal[] = (() => {
  const medals: Medal[] = [];
  const byId = new Map(SESSIONS.map((session) => [session.id, session]));
  const events = new Map(EVENTS.map((event) => [event.id, event]));

  for (const result of RESULTS) {
    if (result.provisional) continue;
    const session = byId.get(result.sessionId)!;
    const event = events.get(session.eventId)!;
    if (!event.awardsMedals) continue;

    if (result.kind === "ranking") {
      if (session.round !== "Final") continue;
      const types = ["gold", "silver", "bronze"] as const;
      for (const entry of result.entries.filter((e) => e.position <= 3)) {
        medals.push({
          eventId: event.id,
          delegationId: entry.delegationId,
          athleteId: entry.athleteId,
          type: types[entry.position - 1],
        });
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
})();
