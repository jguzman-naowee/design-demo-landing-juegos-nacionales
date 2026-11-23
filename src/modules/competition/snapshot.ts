import type { CompetitionData } from "./core";
import { getAthlete, getResult, listDelegations, listEvents, listSessions, listSports, listVenues, registrationsOfEvent } from "./queries";

/**
 * Recorte del modelo que viaja al navegador en la copia estática, donde no hay
 * servidor que filtre. Solo lo que leen los selectores y las filas: sin fichas
 * de deportistas ni medallero. Solo se importa desde el servidor.
 */
export const competitionSnapshot = (sportId?: string): CompetitionData => {
  const events = listEvents({ sportId });
  const sessions = listSessions({ sportId });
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
    sports: sportId ? listSports().filter((s) => s.id === sportId) : listSports(),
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
