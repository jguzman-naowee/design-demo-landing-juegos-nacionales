import { ATHLETES } from "@/modules/athletes/fixtures";
import { DELEGATIONS, SPORTS, VENUES } from "./catalog";
import { createCompetitionQueries } from "./core";
import { ETAPA_DEMO, type Etapa } from "./etapa";
import { cortarEn, EVENTS, REGISTRATIONS } from "./fixtures";

/** Consultas, resultados y medallas tal como están en cada etapa. Se arman una sola vez por etapa. */
const cache = new Map<Etapa, ReturnType<typeof build>>();

const build = (etapa: Etapa) => {
  const { sessions, results, medals } = cortarEn(etapa);
  const queries = createCompetitionQueries({
    sports: SPORTS,
    delegations: DELEGATIONS,
    venues: VENUES,
    athletes: ATHLETES,
    events: EVENTS,
    sessions,
    results,
    registrations: REGISTRATIONS,
  });
  return { ...queries, sessions, results, medals };
};

export const datosDe = (etapa: Etapa = ETAPA_DEMO) => {
  const hit = cache.get(etapa);
  if (hit) return hit;
  const fresh = build(etapa);
  cache.set(etapa, fresh);
  return fresh;
};
