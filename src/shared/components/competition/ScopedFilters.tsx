"use client";

import { X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { SelectField } from "@/components/UX-UI/SelectField";
import { useT } from "@/i18n/LocaleProvider";
import { buildScopedModel } from "@/modules/competition/calendarModel";
import { FilterSheet } from "@/shared/components/FilterSheet";
import { type CompetitionData, createCompetitionQueries } from "@/modules/competition/core";
import type { Scope } from "@/modules/competition/selectors";
import { useEtapa } from "@/modules/competition/useEtapa";
import { dataAtEtapa } from "./dataAtEtapa";
import { withFilterIcons } from "./sportOptions";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";

export type ScopedField = "sport" | "event" | "gender" | "round" | "delegation" | "status";

/** Filtros de una ficha, fuera de cualquier tarjeta: viven en la URL y los lee todo el perfil. */
export const ScopedFilters = ({
  scope,
  data,
  fields: wanted,
  porEtapa = false,
}: {
  scope: Scope;
  data: CompetitionData;
  fields: ScopedField[];
  /** `data` es el torneo terminado y aquí se recorta a la etapa, como en `ScopedCalendar`. */
  porEtapa?: boolean;
}) => {
  const t = useT();
  const params = useSearchParams();
  const { get, set } = useUrlFilters();
  const etapa = useEtapa();
  const { options, totalEvents } = buildScopedModel(
    createCompetitionQueries(porEtapa ? dataAtEtapa(data, etapa) : data),
    scope,
    Object.fromEntries(params),
    porEtapa ? etapa : undefined,
  );
  if (totalEvents === 0) return null;

  const all: Record<ScopedField, { param: string; label: string; placeholder: string; options: { value: string; label: string }[]; resets?: string[] }> = {
    sport: {
      param: "deporte",
      label: t("competition.filterSport"),
      placeholder: t("competition.allSports"),
      options: options.sports,
      resets: ["prueba", "ronda"],
    },
    event: {
      param: "prueba",
      label: t("competition.filterEvent"),
      placeholder: t("competition.allEvents"),
      options: options.events,
      resets: ["ronda"],
    },
    gender: {
      param: "genero",
      label: t("competition.filterGender"),
      // «Todos» solo no dice qué filtra: lleva el rótulo, como los filtros del calendario.
      placeholder: `${t("explorer.filter.gender")}: ${t("explorer.allM")}`,
      options: options.genders.map((g) => ({ value: g, label: t(`competition.gender.${g}`) })),
    },
    round: {
      param: "ronda",
      label: t("competition.filterRound"),
      placeholder: t("competition.allRounds"),
      options: options.rounds,
    },
    delegation: {
      param: "delegacion",
      label: t("competition.filterDelegation"),
      placeholder: t("competition.allDelegations"),
      options: options.delegations,
    },
    status: {
      param: "estado",
      label: t("competition.filterStatus"),
      placeholder: t("competition.allStatuses"),
      options: options.statuses.map((s) => ({ value: s, label: t(`competition.status.${s}`) })),
    },
  };
  const fields = wanted.map((key) => all[key]);
  const active = fields.filter((f) => f.options.some((o) => o.value === get(f.param))).length;

  const clear = () => set(Object.fromEntries(fields.map((field) => [field.param, ""])));
  const selects = (
    <>
      {fields.map((field) => (
        <SelectField
          key={field.param}
          size="md"
          label={field.label}
          placeholder={field.placeholder}
          value={field.options.some((o) => o.value === get(field.param)) ? get(field.param) : ""}
          options={withFilterIcons(field.param, field.options)}
          onChange={(value) =>
            set({ [field.param]: value, ...Object.fromEntries((field.resets ?? []).map((p) => [p, ""])) })
          }
          className="w-full min-w-0 lg:w-auto lg:flex-1"
        />
      ))}
    </>
  );

  return (
    <search aria-label={t("sportPage.filters")} className="mb-6">
      {/* Hoja en móvil, grilla de 3 en tablet y una fila desde `lg`. */}
      <FilterSheet active={active} onClear={clear} className="md:hidden">
        {selects}
      </FilterSheet>
      <div className="hidden items-center gap-2.5 md:grid md:grid-cols-3 lg:flex lg:flex-wrap">
        {selects}
        {active > 0 && (
          <button
            type="button"
            aria-label={t("competition.clearFilters")}
            title={t("competition.clearFilters")}
            onClick={clear}
            className="inline-flex size-11 flex-none items-center justify-center justify-self-start rounded-full border border-border-field text-ink-soft hover:border-brand-primary hover:text-brand-primary"
          >
            <X aria-hidden className="size-4" />
          </button>
        )}
      </div>
    </search>
  );
};
