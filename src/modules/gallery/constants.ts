/**
 * Fotos por página.
 *
 * Compartido entre la vista —que renderiza la primera página en el servidor— y la
 * Server Action que trae las siguientes. Si los dos números no coinciden, la
 * segunda página repite o se salta fotos.
 */
export const PHOTOS_PER_PAGE = 8;
