"use client";

import { DateField } from "@/components/UX-UI/DateField";
import { SearchBox } from "@/components/UX-UI/SearchBox";
import { SelectField, type SelectOption } from "@/components/UX-UI/SelectField";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { useT } from "@/i18n/LocaleProvider";

interface ScheduleFiltersProps {
  sports: SelectOption[];
  categories: SelectOption[];
}

/**
 * Barra de filtros del programa deportivo: deporte por nombre, por catálogo, por
 * categoría y por fecha.
 *
 * Mismo reparto que en Noticias: Client Component porque son controles con
 * eventos, pero sin estado propio —lo que decide vive en la URL, así que un
 * programa filtrado se puede compartir y volver atrás con el navegador—, y las
 * opciones llegan ya resueltas por props para no mandar el catálogo dos veces.
 *
 * Los controles van en `size="md"`: 44px y en píldora. La barra de Noticias usa
 * el compacto porque comparte fila con el paginador; esta tiene la fila entera.
 *
 * OJO — hoy estos filtros no filtran nada. El calendario de esta página es un
 * PNG (ver `ScheduleView`), y además lo que lista son los seis hitos de cierre
 * de inscripción, no una programación por deporte: no hay filas de deporte que
 * esconder. La barra queda montada y escribiendo en la URL para que, cuando el
 * calendario sea una `<table>` con datos del CMS, solo haya que leer esos
 * parámetros en el servidor. Mientras tanto es interfaz por delante del dato.
 */
export const ScheduleFilters = ({
  sports,
  categories,
}: ScheduleFiltersProps) => {
  const t = useT();
  const { get, set } = useUrlFilters();

  return (
    <search aria-label={t("schedule.filters")}>
      <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
        <SearchBox
          size="md"
          label={t("schedule.searchSport")}
          placeholder={t("schedule.searchSport")}
          defaultValue={get("q")}
          onSearch={(value) => set({ q: value })}
          className="w-full md:w-72"
        />

        <SelectField
          size="md"
          label={t("schedule.filterBySport")}
          placeholder={t("schedule.sport")}
          value={get("deporte")}
          options={sports}
          onChange={(value) => set({ deporte: value })}
          className="w-full md:w-56"
        />

        <SelectField
          size="md"
          label={t("schedule.filterByCategory")}
          placeholder={t("schedule.category")}
          value={get("categoria")}
          options={categories}
          onChange={(value) => set({ categoria: value })}
          className="w-full md:w-56"
        />

        <DateField
          size="md"
          label={t("schedule.filterByDate")}
          placeholder={t("schedule.date")}
          value={get("fecha")}
          onChange={(value) => set({ fecha: value })}
          className="w-full md:w-56"
        />
      </div>
    </search>
  );
};
