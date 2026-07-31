"use client";

import { PagePicker } from "@/shared/components/PagePicker";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";

/**
 * Paginador del listado de documentos.
 *
 * Único trozo de cliente de la página: solo traduce el número de página a la URL,
 * que es donde vive el estado. El listado lo sigue renderizando el servidor.
 */
export const DocumentsPager = ({
  page,
  totalPages,
}: {
  page: number;
  totalPages: number;
}) => {
  const { set } = useUrlFilters();

  return (
    <PagePicker
      page={page}
      totalPages={totalPages}
      // La página 1 no lleva parámetro: la URL limpia es la canónica.
      onChange={(target) => set({ page: target === 1 ? "" : target })}
    />
  );
};
