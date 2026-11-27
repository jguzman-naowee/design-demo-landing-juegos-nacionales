"use client";

import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { useId, useState } from "react";
import { SelectField, type SelectOption } from "@/components/UX-UI/SelectField";
import { useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import { withFilterIcons } from "./sportOptions";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";

export interface FilterField {
  /** Parámetro de la URL, en castellano: `deporte`, `prueba`… */
  param: string;
  /** Rótulo visible, «Deporte». */
  label: string;
  /** Nombre accesible del desplegable; contiene el rótulo visible. */
  ariaLabel: string;
  placeholder: string;
  options: SelectOption[];
  /** Parámetros que dependen de este y se vacían al cambiarlo. */
  resets?: string[];
}

/**
 * Lateral de filtros. Solo escribe en la URL; filtra quien la lee (servidor o, en Pages, el navegador). En móvil se
 * pliega tras un botón con el número de filtros activos para no empujar la lista.
 */
export const CompetitionFilters = ({ fields }: { fields: FilterField[] }) => {
  const t = useT();
  const panelId = useId();
  const { get, set } = useUrlFilters();
  const [open, setOpen] = useState(false);
  const isValid = (field: FilterField) => field.options.some((option) => option.value === get(field.param));
  const active = fields.filter(isValid).length;

  return (
    <search aria-label={t("competition.filters")} className="lg:flex lg:max-h-full lg:min-h-0 lg:flex-col">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-3 rounded-container border border-border bg-surface px-4 py-3 text-left text-sm font-bold text-ink lg:hidden"
      >
        <SlidersHorizontal aria-hidden className="size-4 text-brand-primary" />
        <span className="flex-1">{t("competition.filtersTitle")}</span>
        {active > 0 && (
          <span className="rounded-full bg-brand-primary px-2 py-0.5 text-2xs font-extrabold text-white">
            {t(active === 1 ? "competition.activeFilters.one" : "competition.activeFilters.other", { count: active })}
          </span>
        )}
        <ChevronDown aria-hidden className={cn("size-5 text-ink-muted transition-transform", open && "rotate-180")} />
      </button>

      <div
        id={panelId}
        className={cn(
          // Sin relleno propio: el scroll ocupa todo el ancho para que la barra quede en el borde y no pegada a los campos.
          "mt-2 overflow-hidden rounded-container border border-border bg-surface lg:mt-0 lg:flex lg:min-h-0 lg:flex-col",
          open ? "block" : "hidden",
        )}
      >
        {/* Scroll solo en escritorio: lateral fijo bajo la tira de días; con siete campos de 44px no cabe en una laptop. */}
        <ul className="flex flex-col gap-5 p-4 lg:scroll-shadow-y lg:min-h-0 lg:overflow-y-auto">
          {fields.map((field) => (
            <li key={field.param}>
              <p aria-hidden className="mb-2 text-2xs font-extrabold tracking-eyebrow text-neutral-600 uppercase">
                {field.label}
              </p>
              <SelectField
                size="md"
                label={field.ariaLabel}
                placeholder={field.placeholder}
                value={get(field.param)}
                options={withFilterIcons(field.param, field.options)}
                onChange={(value) =>
                  set({ [field.param]: value, ...Object.fromEntries((field.resets ?? []).map((p) => [p, ""])) })
                }
                className="w-full"
              />
            </li>
          ))}
        </ul>
        <div className="shrink-0 border-t border-border p-4">
          <button
            type="button"
            disabled={active === 0}
            onClick={() => set(Object.fromEntries(fields.map((field) => [field.param, ""])))}
            className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full border border-border-field text-sm font-bold text-ink-soft transition-colors hover:border-brand-primary hover:text-brand-primary disabled:cursor-default disabled:border-border disabled:text-neutral-400"
          >
            <X aria-hidden className="size-4" />
            {t("competition.clearFilters")}
          </button>
        </div>
      </div>
    </search>
  );
};
