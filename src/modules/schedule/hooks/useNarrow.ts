"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(max-width: 47.99rem)";

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

/** Debajo de `md`. En el servidor es falso: hidrata como escritorio y corrige al montar. */
export const useNarrow = () =>
  useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
