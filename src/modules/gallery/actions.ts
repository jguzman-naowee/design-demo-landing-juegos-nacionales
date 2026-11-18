import type { Photo } from "@/content/types";

/**
 * Trae una página más de fotos.
 *
 * RAMA DE COPIA CONGELADA. En `main` esto es una Server Action que consulta la
 * capa de contenido; aquí no puede serlo, porque Pages no ejecuta nada en
 * servidor y Next rechaza la compilación si encuentra un `"use server"`.
 *
 * Devolver "no hay más" es fiel al comportamiento real de la maqueta: la galería
 * trae seis fotos y `PHOTOS_PER_PAGE` es ocho, así que caben en una sola página y
 * el botón «Ver más fotos» no llega a aparecer. Si algún día entran más fotos,
 * esta variante las dejaría fuera — y ahí habría que traérselas al cliente.
 */
export const loadPhotosPage = async (
  _page: number,
  _albumSlug?: string,
): Promise<{ photos: Photo[]; hasMore: boolean }> => ({
  photos: [],
  hasMore: false,
});
