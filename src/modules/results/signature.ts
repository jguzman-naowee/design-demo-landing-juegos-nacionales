import type { Etapa } from "@/modules/competition/etapa";
import { datosDe } from "@/modules/competition/porEtapa";

/** Lo que una sesión muestra en una etapa (estado, rivales y resultado): igual firma, mismo HTML. */
export const firmaDeSesion = (sessionId: string, etapa: Etapa): string => {
  const { sessions, getResult } = datosDe(etapa);
  const session = sessions.find((s) => s.id === sessionId);
  return JSON.stringify([session?.status, session?.sides ?? null, getResult(sessionId) ?? null]);
};

/** Lo mismo para todas las rondas de una prueba: tablas de posiciones y lista de otros partidos. */
export const firmaDeEvento = (eventId: string, etapa: Etapa): string => {
  const { sessions } = datosDe(etapa);
  return JSON.stringify(sessions.filter((s) => s.eventId === eventId).map((s) => firmaDeSesion(s.id, etapa)));
};
