"use client";

import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { useId, useState } from "react";
import { SearchBox } from "@/components/UX-UI/SearchBox";
import { useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";

const PARAMS = ["q", "tipo", "programacion", "paralimpico"] as const;

const LABEL = "mb-2 text-2xs font-extrabold tracking-eyebrow text-neutral-600 uppercase";
const OPTION =
  "flex min-h-10 cursor-pointer items-center gap-3 rounded-control px-2 text-sm text-ink hover:bg-surface-muted has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-primary";

/**
 * Lateral de filtros de `/deportes`, con la organización de Ciclo Olímpico. Solo
 * escribe en la URL (filtra el servidor o, en Pages, el navegador); en móvil se pliega.
 */
export const SportsFilters = ({ paralympic }: { paralympic: boolean }) => {
  const t = useT();
  const panelId = useId();
  const { get, set } = useUrlFilters();
  const [open, setOpen] = useState(false);
  const active = PARAMS.filter((param) => get(param)).length;
  const kind = get("tipo");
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

  const kinds = [
    { value: "", label: t("sportsHub.kind.all") },
    { value: "individuales", label: t("sportsHub.kind.individual") },
    { value: "conjunto", label: t("sportsHub.kind.team") },
  ];
  // Sin deportes paralímpicos en el catálogo el filtro siempre daría vacío.
  const toggles = [
    { param: "programacion", label: t("sportsHub.withSchedule") },
    ...(paralympic ? [{ param: "paralimpico", label: t("sportsHub.paralympicOnly") }] : []),
  ] as const;

  return (
    <search aria-label={t("sportsHub.filters")}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-3 rounded-container border border-border bg-surface px-4 py-3 text-left text-sm font-bold text-ink lg:hidden"
      >
        <SlidersHorizontal aria-hidden className="size-4 text-brand-primary" />
        <span className="flex-1">{t("sportsHub.filtersTitle")}</span>
        {active > 0 && (
          <span className="rounded-full bg-brand-primary px-2 py-0.5 text-2xs font-extrabold text-white">
            {t(active === 1 ? "sportsHub.activeFilters.one" : "sportsHub.activeFilters.other", { count: active })}
          </span>
        )}
        <ChevronDown aria-hidden className={cn("size-5 text-ink-muted motion-safe:transition-transform", open && "rotate-180")} />
      </button>

      <div
        id={panelId}
        className={cn("mt-2 rounded-container border border-border bg-surface p-5 lg:mt-0 lg:block", open ? "block" : "hidden")}
      >
        <div className="divide-y divide-border">
          <div className="pb-4">
            <p aria-hidden className={LABEL}>{t("sportsHub.label.search")}</p>
            <SearchBox
              key={searchKey}
              size="md"
              label={t("sportsHub.search")}
              placeholder={t("sportsHub.search")}
              defaultValue={q}
              onSearch={(value) => {
                setSent(value);
                set({ q: value });
              }}
              className="w-full"
            />
          </div>

          {/* No controlados y con clave en la URL: marcan al instante y se reinician al limpiar. */}
          <fieldset key={`tipo-${kind}`} className="py-4">
            <legend className={cn(LABEL, "float-left w-full")}>{t("sportsHub.label.kind")}</legend>
            <div className="clear-both flex flex-col gap-0.5">
              {kinds.map((option) => (
                <label key={option.value || "todos"} className={OPTION}>
                  <input
                    type="radio"
                    name="tipo"
                    value={option.value}
                    defaultChecked={kind === option.value}
                    onChange={() => set({ tipo: option.value })}
                    className="size-4 accent-brand-primary"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset key={toggles.map((toggle) => get(toggle.param)).join("-")} className="py-4">
            <legend className={cn(LABEL, "float-left w-full")}>{t("sportsHub.label.show")}</legend>
            <div className="clear-both flex flex-col gap-0.5">
              {toggles.map((toggle) => (
                <label key={toggle.param} className={OPTION}>
                  <input
                    type="checkbox"
                    defaultChecked={get(toggle.param) === "si"}
                    onChange={(event) => set({ [toggle.param]: event.target.checked ? "si" : "" })}
                    className="size-4 accent-brand-primary"
                  />
                  {toggle.label}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <button
          type="button"
          disabled={active === 0}
          onClick={() => set(Object.fromEntries(PARAMS.map((param) => [param, ""])))}
          className="mt-2 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full border border-border-field text-sm font-bold text-ink-soft transition-colors hover:border-brand-primary hover:text-brand-primary disabled:cursor-default disabled:border-border disabled:text-neutral-400"
        >
          <X aria-hidden className="size-4" />
          {t("sportsHub.clearFilters")}
        </button>
      </div>
    </search>
  );
};
