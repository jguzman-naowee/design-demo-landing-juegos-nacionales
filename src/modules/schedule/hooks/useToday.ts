"use client";

import { useSyncExternalStore } from "react";
import { todayInBogota } from "../gamesSchedule";

// Revisa cada minuto: una pestaña abierta pasada la medianoche cambia de día sola.
const subscribe = (onChange: () => void) => {
  const id = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(id);
};

const clientToday = () => todayInBogota(new Date());

/**
 * «Hoy» en Colombia. Hidrata con la fecha del servidor y luego toma la del
 * navegador, así la copia estática (fecha de compilación) no se queda vieja.
 */
export const useToday = (serverToday: string) =>
  useSyncExternalStore(subscribe, clientToday, () => serverToday);
