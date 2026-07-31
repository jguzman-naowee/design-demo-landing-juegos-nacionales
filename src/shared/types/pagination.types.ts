/** Estado de paginación tal como lo consume la UI. */
export interface PaginationState {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export const hasPreviousPage = (state: PaginationState): boolean =>
  state.page > 1;

export const hasNextPage = (state: PaginationState): boolean =>
  state.page < state.totalPages;

/**
 * Ventana de páginas alrededor de la actual, con elipsis.
 * Devuelve números y `"…"` para que el componente solo pinte.
 */
export const buildPageRange = (
  current: number,
  total: number,
  siblings = 1,
): Array<number | "…"> => {
  if (total <= 1) return [1];

  const pages = new Set<number>([1, total]);
  for (let page = current - siblings; page <= current + siblings; page++) {
    if (page > 1 && page < total) pages.add(page);
  }

  const sorted = [...pages].sort((a, b) => a - b);
  return sorted.flatMap((page, index) => {
    const previous = sorted[index - 1];
    return previous !== undefined && page - previous > 1
      ? (["…", page] as Array<number | "…">)
      : [page];
  });
};
