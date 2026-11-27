"use client";

import { useRouter } from "next/navigation";
import { SelectField } from "@/components/UX-UI/SelectField";
import { FilterSheet } from "@/shared/components/FilterSheet";
import { useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import type { ExplorerModel } from "@/modules/competition/explorerModel";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import {
  withFilterIcons,
  withSportIcons,
} from "@/shared/components/competition/sportOptions";
import { explorerHref } from "./explorerParts";

const PARAMS = ["sede", "delegacion", "genero", "categoria"] as const;

/** Un filtro aplicado se ve igual que los demás, solo resaltado: la barra no cambia de forma. */
const ACTIVE =
  "[&_[role=combobox]]:border-2 [&_[role=combobox]]:border-brand-primary [&_[role=combobox]]:bg-brand-primary-50 [&_[role=combobox]]:font-bold";

interface Props {
  model: ExplorerModel;
}

/** Barra de filtros: la misma en los tres niveles. Bajo `lg` queda la hoja compartida (`FilterSheet`). */
export const ExplorerFilters = ({ model }: Props) => {
  const t = useT();
  const router = useRouter();
  const { get, set } = useUrlFilters();
  const { query, options } = model;
  const active = PARAMS.filter((p) => get(p)).length + (query.sportId ? 1 : 0);

  // Cambiar de deporte es cambiar de nivel: va al historial, no reemplaza.
  const pickSport = (sportId: string) =>
    router.push(
      explorerHref(query, {
        sportId: sportId || undefined,
        eventId: undefined,
        day: 0,
      }),
      { scroll: false },
    );

  // Elegir una prueba abre su detalle (y su deporte); quitarla vuelve a la lista de pruebas del deporte.
  const pickEvent = (eventId: string) => {
    const sportId =
      options.events.find((e) => e.value === eventId)?.sportId ?? query.sportId;
    router.push(
      explorerHref(query, { sportId, eventId: eventId || undefined, day: 0 }),
      { scroll: false },
    );
  };

  const fields = (size: "md" | "compact") => [
    <SelectField
      key="deporte"
      size={size}
      label={t("explorer.filter.sport")}
      placeholder={`${t("explorer.filter.sport")}: ${t("explorer.allM")}`}
      value={query.sportId ?? ""}
      options={withSportIcons(options.sports)}
      onChange={pickSport}
      clearLabel={t("explorer.removeSport")}
      className={cn(query.sportId && ACTIVE)}
    />,
    <SelectField
      key="prueba"
      size={size}
      label={t("explorer.filter.event")}
      placeholder={`${t("explorer.filter.event")}: ${t("explorer.allF")}`}
      value={query.eventId ?? ""}
      options={options.events}
      onChange={pickEvent}
      clearLabel={t("explorer.clear")}
      className={cn(query.eventId && ACTIVE)}
    />,
    ...(
      [
        [
          "delegacion",
          "explorer.filter.delegation",
          "explorer.allF",
          options.delegations,
        ],
        [
          "genero",
          "explorer.filter.gender",
          "explorer.allM",
          options.genders.map((g) => ({
            value: g,
            label: t(`competition.gender.${g}`),
          })),
        ],
        [
          "categoria",
          "explorer.filter.category",
          "explorer.allF",
          options.categories,
        ],
        ["sede", "explorer.filter.sede", "explorer.allF", options.sedes],
      ] as const
    ).map(([param, label, all, opts]) => (
      <SelectField
        key={param}
        size={size}
        label={t(label)}
        placeholder={`${t(label)}: ${t(all)}`}
        value={get(param)}
        options={withFilterIcons(param, [...opts])}
        onChange={(value) => set({ [param]: value })}
        clearLabel={t("explorer.clear")}
        className={cn(get(param) && ACTIVE)}
      />
    )),
  ];

  return (
    <search aria-label={t("explorer.filters")}>
      <div className="hidden grid-cols-6 items-center gap-2.5 lg:grid">
        {fields("md")}
      </div>

      <FilterSheet
        active={active}
        onClear={() => {
          set(Object.fromEntries(PARAMS.map((p) => [p, ""])));
          if (query.sportId) pickSport("");
        }}
        className="lg:hidden"
      >
        {fields("md")}
      </FilterSheet>
    </search>
  );
};
