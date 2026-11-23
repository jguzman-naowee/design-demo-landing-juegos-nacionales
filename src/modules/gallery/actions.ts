import type { Photo } from "@/content/types";
import { PHOTOS_PER_PAGE } from "./constants";

/**
 * Paginación de la galería, en el navegador.
 *
 * Esta copia se publica como export estático (`output: "export"`): no admite
 * Server Actions ni leer `?album=` en el servidor. Se reparte la lista ya filtrada.
 */
export const photosPage = (photos: Photo[], page: number) => ({
  photos: photos.slice(0, page * PHOTOS_PER_PAGE),
  hasMore: photos.length > page * PHOTOS_PER_PAGE,
});
