import type { CompetitionData } from "@/modules/competition/core";
import { cutResults, cutSessions } from "@/modules/competition/cut";
import type { Etapa } from "@/modules/competition/etapa";

/**
 * Recorta en el navegador el torneo terminado (`competitionSnapshot(scope, "despues")`) a la etapa
 * activa: un solo envío de datos sirve a las cuatro, en vez de una copia por etapa.
 */
export const dataAtEtapa = (data: CompetitionData, etapa: Etapa): CompetitionData =>
  etapa === "despues"
    ? data
    : { ...data, sessions: cutSessions(data.sessions, etapa), results: cutResults(data.results, data.sessions, etapa) };
