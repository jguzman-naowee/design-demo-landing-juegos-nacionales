"use client";

import { X } from "lucide-react";
import { SearchBox } from "@/components/UX-UI/SearchBox";
import { SelectField, type SelectOption } from "@/components/UX-UI/SelectField";
import { cn } from "@/lib/utils";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { useT } from "@/i18n/LocaleProvider";

interface AthletesFiltersProps {
  genders: SelectOption[];
  departments: SelectOption[];
  sports: SelectOption[];
}

/**
 * Barra de filtros del directorio.
 *
 * Client Component porque son controles con eventos, pero sin estado de datos:
 * todo lo que decide vive en la URL y el listado lo renderiza el servidor. Es el
 * mismo patrón de `NewsFilters`.
 *
 * Cambiar cualquier filtro vuelve a la página 1: mantener la 7 tras filtrar deja
 * a la persona mirando una tabla vacía sin entender por qué.
 */
export const AthletesFilters = ({
  genders,
  departments,
  sports,
}: AthletesFiltersProps) => {
  const t = useT();
  const { get, set } = useUrlFilters();

  const filter = (key: string, value: string) => set({ [key]: value, page: 1 });

  const active = Boolean(
    get("q") || get("sexo") || get("departamento") || get("deporte"),
  );

  return (
    <div className="flex flex-wrap items-center gap-3">
      <SearchBox
        label={t("athletes.search")}
        placeholder={t("athletes.searchByName")}
        defaultValue={get("q")}
        onSearch={(value) => filter("q", value)}
        className="w-full sm:w-72"
      />

      <SelectField
        label={t("athletes.filterBySex")}
        placeholder={t("athletes.sex")}
        value={get("sexo")}
        options={genders}
        onChange={(value) => filter("sexo", value)}
        className="w-full sm:w-40"
      />

      <SelectField
        label={t("athletes.filterByRegion")}
        placeholder={t("athletes.region")}
        value={get("departamento")}
        options={departments}
        onChange={(value) => filter("departamento", value)}
        className="w-full sm:w-56"
      />

      <SelectField
        label={t("athletes.filterBySport")}
        placeholder={t("athletes.sport")}
        value={get("deporte")}
        options={sports}
        onChange={(value) => filter("deporte", value)}
        className="w-full sm:w-56"
      />

      {/* Siempre presente, como en el diseño: que el botón aparezca y desaparezca
          mueve la barra de filtros justo cuando se está usando. Se deshabilita
          cuando no hay nada que limpiar, que dice lo mismo sin saltos. */}
      <button
        type="button"
        disabled={!active}
        onClick={() =>
          set({ q: "", sexo: "", departamento: "", deporte: "", page: 1 })
        }
        className={cn(
          "flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs leading-4 font-semibold",
          "text-green-500 transition-colors duration-150",
          "hover:bg-surface-muted",
          "disabled:pointer-events-none disabled:text-neutral-400",
        )}
      >
        <X aria-hidden className="size-4" />
        Limpiar
      </button>
    </div>
  );
};
