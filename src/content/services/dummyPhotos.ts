import type { Photo } from "@/content/types";
import { fixturePhotos } from "../fixtures";

// Solo las fotos de stock de deportes: las demás piezas son gráficas del evento.
const POOL = fixturePhotos.filter((photo) => photo.media.id.startsWith("pexels-"));

const hash = (key: string) => [...key].reduce((total, char) => (total * 31 + char.charCodeAt(0)) >>> 0, 7);

/**
 * Fotos de relleno para fichas sin galería propia. Cantidad (2 a todas) y orden
 * salen de `key`, así cada delegación o deporte se ve distinto y estable.
 */
export const dummyPhotosFor = (key: string): Photo[] => {
  const seed = hash(key);
  const count = 2 + (seed % (POOL.length - 1));
  return Array.from({ length: count }, (_, index) => POOL[(seed + index) % POOL.length]);
};
