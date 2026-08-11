"use client";

import { SearchBox } from "@/components/UX-UI/SearchBox";
import { PagePicker } from "@/shared/components/PagePicker";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { useT } from "@/i18n/LocaleProvider";

interface DocumentsFiltersProps {
  page: number;
  totalPages: number;
  /** Con `false` solo se muestra el paginador. */
  searchable?: boolean;
}

/**
 * Barra de filtros del listado de documentos: búsqueda a la izquierda, paginador
 * a la derecha.
 *
 * Único trozo de cliente de la página, y sin estado de datos: traduce búsqueda y
 * página a la URL, que es donde vive el estado. Buscar vuelve a la página 1 —
 * mantener la 3 tras filtrar deja al usuario mirando una lista vacía.
 */
export const DocumentsFilters = ({
  page,
  totalPages,
  searchable,
}: DocumentsFiltersProps) => {
  const t = useT();
  const { get, set } = useUrlFilters();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {searchable ? (
        <SearchBox
          label={t("documents.search")}
          placeholder={t("search.placeholder")}
          defaultValue={get("q")}
          onSearch={(value) => set({ q: value, page: 1 })}
          className="w-full sm:w-72"
        />
      ) : (
        <span />
      )}

      {totalPages > 1 && (
        <PagePicker
          page={page}
          totalPages={totalPages}
          // La página 1 no lleva parámetro: la URL limpia es la canónica.
          onChange={(target) => set({ page: target === 1 ? "" : target })}
        />
      )}
    </div>
  );
};
