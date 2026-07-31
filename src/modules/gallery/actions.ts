"use server";

import { content } from "@/content/services";
import type { Photo } from "@/content/types";
import { PHOTOS_PER_PAGE } from "./constants";

/**
 * Trae una página más de fotos.
 *
 * Es una Server Action y no una ruta de API porque no hay nada que exponer: solo
 * la galería la usa, y así la capa de contenido —y con ella la URL y las claves
 * del CMS— se queda en el servidor. El cliente solo pide "la página N".
 */
export const loadPhotosPage = async (
  page: number,
  albumSlug?: string,
): Promise<{ photos: Photo[]; hasMore: boolean }> => {
  const result = await content.listPhotos({
    page,
    limit: PHOTOS_PER_PAGE,
    albumSlug,
  });

  return {
    photos: result.items,
    hasMore: result.page < result.totalPages,
  };
};
