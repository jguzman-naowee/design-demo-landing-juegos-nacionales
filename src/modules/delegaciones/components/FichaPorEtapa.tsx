"use client";

import { type ComponentProps } from "react";
import { type CompetitionData } from "@/modules/competition/core";
import { cutResults, cutSessions } from "@/modules/competition/cut";
import { useEtapa } from "@/modules/competition/useEtapa";
import { ScopedCalendar } from "@/shared/components/competition/ScopedCalendar";
import { ScopedFilters } from "@/shared/components/competition/ScopedFilters";

const VACIO: CompetitionData = {
  athletes: [],
  delegations: [],
  events: [],
  registrations: [],
  results: [],
  sessions: [],
  sports: [],
  venues: [],
};

/**
 * Recorta en el navegador el torneo terminado a la etapa activa: la ficha viaja una
 * sola vez y su calendario (que ya se arma en cliente) no duplica HTML ni ids por etapa.
 */
const usePorEtapa = (data: CompetitionData): CompetitionData => {
  const etapa = useEtapa();
  if (etapa === "sin-contenido") return VACIO;
  const sessions = cutSessions(data.sessions, etapa);
  return { ...data, results: cutResults(data.results, sessions, etapa), sessions };
};

export const FichaFilters = ({ data, ...rest }: ComponentProps<typeof ScopedFilters>) => {
  const recortado = usePorEtapa(data);
  return <ScopedFilters {...rest} data={recortado} />;
};

export const FichaCalendar = ({ data, ...rest }: ComponentProps<typeof ScopedCalendar>) => {
  const recortado = usePorEtapa(data);
  return <ScopedCalendar {...rest} data={recortado} />;
};
