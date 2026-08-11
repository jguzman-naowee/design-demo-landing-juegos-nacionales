"use client";

import { SearchBox } from "@/components/UX-UI/SearchBox";
import { SelectField, type SelectOption } from "@/components/UX-UI/SelectField";
import { PagePicker } from "@/shared/components/PagePicker";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { useT } from "@/i18n/LocaleProvider";

interface NewsFiltersProps {
  page: number;
  totalPages: number;
  categories: SelectOption[];
  authors: SelectOption[];
}

/**
 * Barra de filtros del listado: búsqueda, orden, autor, categoría y paginador.
 *
 * Client Component porque son controles con eventos, pero NO tiene estado de
 * datos: todo lo que decide vive en la URL y el listado lo renderiza el servidor.
 * Por eso recibe las opciones ya resueltas en vez de pedirlas — así el catálogo
 * de categorías y autores no viaja al cliente dos veces.
 *
 * Cambiar cualquier filtro vuelve a la página 1: mantener la 7 tras filtrar deja
 * al usuario mirando un listado vacío sin entender por qué.
 */
export const NewsFilters = ({
  page,
  totalPages,
  categories,
  authors,
}: NewsFiltersProps) => {
  const t = useT();
  const { get, set } = useUrlFilters();

  const filter = (key: string, value: string) => set({ [key]: value, page: 1 });

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox
          label={t("news.search")}
          placeholder={t("search.placeholder")}
          defaultValue={get("q")}
          onSearch={(value) => filter("q", value)}
          className="w-full sm:w-72"
        />

        <SelectField
          label={t("news.sortByDate")}
          placeholder={t("news.date")}
          value={get("orden")}
          onChange={(value) => filter("orden", value)}
          options={[
            { value: "recientes", label: t("news.newest") },
            { value: "antiguas", label: t("news.oldest") },
          ]}
          className="w-28"
        />

        <SelectField
          label={t("news.filterByAuthor")}
          placeholder={t("news.author")}
          value={get("autor")}
          onChange={(value) => filter("autor", value)}
          options={authors}
          className="w-28"
        />

        <SelectField
          label={t("news.filterByCategory")}
          placeholder={t("news.category")}
          value={get("categoria")}
          onChange={(value) => filter("categoria", value)}
          options={categories}
          className="w-32"
        />
      </div>

      {totalPages > 1 && (
        <PagePicker
          page={page}
          totalPages={totalPages}
          onChange={(target) => set({ page: target === 1 ? "" : target })}
        />
      )}
    </div>
  );
};
