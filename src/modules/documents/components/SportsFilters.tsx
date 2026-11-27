"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { SearchBox } from "@/components/UX-UI/SearchBox";
import { SelectField, type SelectOption } from "@/components/UX-UI/SelectField";
import { useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import { FilterSheet } from "@/shared/components/FilterSheet";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";

const PARAMS = ["q", "tipo", "delegacion", "programacion", "paralimpico"] as const;

/** Un filtro aplicado se ve igual que los demás, solo resaltado: la barra no cambia de forma. */
const ACTIVE = "[&_[role=combobox]]:border-2 [&_[role=combobox]]:border-brand-primary [&_[role=combobox]]:bg-brand-primary-50 [&_[role=combobox]]:font-bold";

interface Props {
  paralympic: boolean;
  /** Nombres de deporte para elegir al escribir. */
  sportNames: SelectOption[];
  delegations: { value: string; label: string }[];
}

/**
 * Barra de filtros de `/deportes`, como la del calendario: buscador y desplegables en una fila.
 * Solo escribe en la URL (filtra el servidor o, en Pages, el navegador).
 */
export const SportsFilters = ({ paralympic, delegations, sportNames }: Props) => {
  const t = useT();
  const { get, set } = useUrlFilters();
  const active = PARAMS.filter((param) => get(param)).length;
  // `q` cambiado desde fuera (limpiar, estado vacío, atrás) reinicia el buscador;
  // el que escribe el propio buscador no, o perdería el foco a media palabra.
  const q = get("q");
  const [seen, setSeen] = useState(q);
  const [sent, setSent] = useState(q);
  const [searchKey, setSearchKey] = useState(0);
  if (q !== seen) {
    setSeen(q);
    if (q !== sent) setSearchKey(searchKey + 1);
  }

  const show = get("programacion") === "si" ? "programacion" : get("paralimpico") === "si" ? "paralimpico" : "";
  const showOptions = [
    { value: "programacion", label: t("sportsHub.withSchedule") },
    ...(paralympic ? [{ value: "paralimpico", label: t("sportsHub.paralympicOnly") }] : []),
  ];

  const clearAll = () => set(Object.fromEntries(PARAMS.map((param) => [param, ""])));
  // En la hoja solo viven los desplegables; el buscador se queda a la vista.
  const sheetActive = [get("tipo"), get("delegacion"), show].filter(Boolean).length;

  const selects = (
    <>
      <SelectField
        size="md"
        label={t("sportsHub.label.kind")}
        placeholder={`${t("sportsHub.label.kind")}: ${t("explorer.allM")}`}
        value={get("tipo")}
        options={[
          { value: "individuales", label: t("sportsHub.kind.individual") },
          { value: "conjunto", label: t("sportsHub.kind.team") },
        ]}
        onChange={(value) => set({ tipo: value })}
        clearLabel={t("sportsHub.clearFilters")}
        className={cn(get("tipo") && ACTIVE)}
      />
      <SelectField
        size="md"
        label={t("explorer.filter.delegation")}
        placeholder={`${t("explorer.filter.delegation")}: ${t("explorer.allF")}`}
        value={get("delegacion")}
        options={delegations}
        onChange={(value) => set({ delegacion: value })}
        clearLabel={t("sportsHub.clearFilters")}
        className={cn(get("delegacion") && ACTIVE)}
      />
      <SelectField
        size="md"
        label={t("sportsHub.label.show")}
        placeholder={`${t("sportsHub.label.show")}: ${t("explorer.allM")}`}
        value={show}
        options={showOptions}
        onChange={(value) => set({ programacion: value === "programacion" ? "si" : "", paralimpico: value === "paralimpico" ? "si" : "" })}
        clearLabel={t("sportsHub.clearFilters")}
        className={cn(show && ACTIVE)}
      />
    </>
  );

  return (
    // Por debajo de `lg`: buscador + botón «Filtros». Desde `lg`, todo en una fila.
    <search aria-label={t("sportsHub.filters")} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2.5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.2fr)_minmax(0,1.1fr)_minmax(0,1.5fr)_auto] lg:items-center">
      <SearchBox
        key={searchKey}
        size="md"
        label={t("sportsHub.search")}
        placeholder={t("sportsHub.search")}
        defaultValue={q}
        suggestions={sportNames}
        onSearch={(value) => {
          setSent(value);
          set({ q: value });
        }}
        className="w-full"
      />
      <FilterSheet className="lg:hidden" active={sheetActive} canClear={active > 0} onClear={clearAll}>
        {selects}
      </FilterSheet>
      <div className="hidden lg:contents">{selects}</div>
      <button
        type="button"
        disabled={active === 0}
        onClick={clearAll}
        aria-label={t("sportsHub.clearFilters")}
        title={t("sportsHub.clearFilters")}
        className="hidden size-11 items-center lg:inline-flex justify-center justify-self-start rounded-full border border-border-field text-ink-soft transition-colors hover:border-brand-primary hover:text-brand-primary disabled:cursor-default disabled:border-border disabled:text-neutral-400"
      >
        <X aria-hidden className="size-4" />
      </button>
    </search>
  );
};
