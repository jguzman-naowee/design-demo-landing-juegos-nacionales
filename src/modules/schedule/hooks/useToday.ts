"use client";

import { useSyncExternalStore } from "react";
import { esEtapa, ETAPA_DEMO, hoyDeEtapa } from "@/modules/competition/etapa";

// El script del layout fija la etapa antes de hidratar; solo cambia si el marco la cambia.
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-etapa"], attributes: true });
  return () => observer.disconnect();
};

const clientToday = () => {
  const etapa = document.documentElement.dataset.etapa;
  return hoyDeEtapa(esEtapa(etapa) ? etapa : ETAPA_DEMO);
};

/** «Hoy» de la etapa activa: el mismo reloj para cronograma, voluntarios y competencia. */
export const useToday = (serverToday: string) =>
  useSyncExternalStore(subscribe, clientToday, () => serverToday);
