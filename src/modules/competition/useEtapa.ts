"use client";

import { useSyncExternalStore } from "react";
import { esEtapa, ETAPA_DEMO, type Etapa } from "./etapa";

// El script del layout fija la etapa antes de hidratar; en el servidor se asume la de la demo.
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-etapa"], attributes: true });
  return () => observer.disconnect();
};

const clientEtapa = (): Etapa => {
  const valor = document.documentElement.dataset.etapa;
  return esEtapa(valor) ? valor : ETAPA_DEMO;
};

export const useEtapa = (): Etapa => useSyncExternalStore(subscribe, clientEtapa, () => ETAPA_DEMO);
