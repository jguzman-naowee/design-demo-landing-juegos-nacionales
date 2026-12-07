import type { CompetitionData } from "./core";
import type { Scope } from "./selectors";
import type { Etapa } from "./etapa";
import { datosDe } from "./porEtapa";
import { getAthlete, listDelegations, listEvents, listSports, listVenues, registrationsOfEvent } from "./queries";

/**
 * Recorte del modelo que viaja al navegador en la copia estática, donde no hay
 * servidor que filtre. Solo lo que leen los selectores y las filas: sin fichas
 * de deportistas ni medallero. Con `scope`, solo lo de esa ficha. Solo se importa desde el servidor.
 */
export const competitionSnapshot = (scope: Scope = {}, etapa?: Etapa): CompetitionData => {
  const { getResult, listSessions } = datosDe(etapa);
  const sessions = listSessions(scope);
  const eventIds = new Set(sessions.map((s) => s.eventId));
  const narrowed = Boolean(scope.delegationId || scope.venueId);
  const events = listEvents({ sportId: scope.sportId }).filter((e) => !narrowed || eventIds.has(e.id));
  const sportIds = new Set(events.map((e) => e.sportId));
  const results = sessions.flatMap((session) => getResult(session.id) ?? []);
  const athleteIds = new Set(results.flatMap((r) => (r.kind === "ranking" ? r.entries.map((e) => e.athleteId) : [])));
  const venueIds = new Set(sessions.map((s) => s.venueId));
  // Una fila por prueba y delegación: es lo único que mira el filtro por delegación.
  const registrations = events.flatMap((event) =>
    [...new Set(registrationsOfEvent(event.id).map((r) => r.delegationId))].map((delegationId) => ({
      eventId: event.id,
      delegationId,
    })),
  );

  return {
    sports: scope.sportId || narrowed ? listSports().filter((s) => sportIds.has(s.id) || s.id === scope.sportId) : listSports(),
    delegations: listDelegations(),
    venues: listVenues().filter((v) => venueIds.has(v.id)).map(({ id, name, sedeId }) => ({ id, name, sedeId })),
    athletes: [...athleteIds].flatMap((id) => {
      const athlete = getAthlete(id);
      return athlete ? [{ id, name: athlete.name }] : [];
    }),
    events,
    sessions,
    results,
    registrations,
  };
};
