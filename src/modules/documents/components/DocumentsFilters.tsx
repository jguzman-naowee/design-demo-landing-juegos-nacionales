"use client";

import { SearchBox } from "@/components/UX-UI/SearchBox";
import { PagePicker } from "@/shared/components/PagePicker";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { useT } from "@/i18n/LocaleProvider";

/**
 * Búsqueda del listado de documentos. Buscar vuelve a la página 1: mantener la 3
 * tras filtrar deja al usuario mirando una lista vacía.
 */
export const DocumentsFilters = ({ searchable }: { searchable?: boolean }) => {
  const t = useT();
  const { get, set } = useUrlFilters();

  if (!searchable) return null;

  return (
    <SearchBox
      label={t("documents.search")}
      placeholder={t("search.placeholder")}
      defaultValue={get("q")}
      onSearch={(value) => set({ q: value, page: 1 })}
      className="w-full sm:w-72"
    />
  );
};

/** Paginador bajo la lista (DC-001). La página 1 no lleva parámetro: URL canónica. */
export const DocumentsPager = ({
  page,
  totalPages,
}: {
  page: number;
  totalPages: number;
}) => {
  const { set } = useUrlFilters();

  if (totalPages <= 1) return null;

  return (
    <div className="mt-6 flex justify-end">
      <PagePicker
        page={page}
        totalPages={totalPages}
        onChange={(target) => set({ page: target === 1 ? "" : target })}
      />
    </div>
  );
};
