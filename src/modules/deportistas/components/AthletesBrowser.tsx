"use client";

import { ChevronRight, Mars, Venus, VenusAndMars, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { SearchBox } from "@/components/UX-UI/SearchBox";
import { SelectField } from "@/components/UX-UI/SelectField";
import { TABLE_HEAD_CELL } from "@/components/UX-UI/table";
import { useT } from "@/i18n/LocaleProvider";
import { useEtapa } from "@/modules/competition/useEtapa";
import { EmptyState } from "@/shared/components/EmptyState";
import { MedalChips } from "@/shared/components/competition/MedalChips";
import { FilterSheet } from "@/shared/components/FilterSheet";
import { PagePicker } from "@/shared/components/PagePicker";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { cn } from "@/lib/utils";
import { SportTag } from "./SportTag";
import {
  FINAL_DELEGATIONS,
  getSportByName,
} from "@/modules/competition/lookups";
import { withMedalIcons } from "@/shared/components/competition/sportOptions";
import { SportPictogram } from "@/components/UX-UI/SportIcon/SportPictogram";
import {
  directoryDe,
  DIRECTORY_SEXES,
  DIRECTORY_SPORTS,
  type Sex,
} from "../data";

const PAGE_SIZE = 25;
const HREF = "/deportistas";
const SEARCH_HINT_ID = "athletes-search-hint";
const SEXES: Sex[] = DIRECTORY_SEXES;
const MEDAL_FILTERS = ["any", "gold", "silver", "bronze"] as const;
type MedalFilter = (typeof MEDAL_FILTERS)[number];

/** Sin tildes y en minúsculas; mismo criterio que el resto de buscadores. */
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/**
 * Listado de deportistas con filtros por deporte, delegación y sexo, buscador y
 * paginación. Todo en el navegador y con la URL como estado, igual que
 * `SportsHubFromUrl`: la copia estática no tiene servidor que filtre.
 *
 * Hasta `lg` es una lista de tarjetas; desde `lg`, la tabla.
 */
export const AthletesBrowser = () => {
  const t = useT();
  // La lista se arma en el navegador (lee la URL): ya conoce la etapa, sin parpadeo.
  const etapa = useEtapa();
  const directory = directoryDe(etapa);
  const params = useSearchParams();
  const { get, set } = useUrlFilters();
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchTyped, setSearchTyped] = useState(false);

  const sport = params.get("deporte") ?? "";
  const delegation = params.get("delegacion") ?? "";
  const rawSex = params.get("sexo") ?? "";
  const sex = SEXES.includes(rawSex as Sex) ? (rawSex as Sex) : "";
  const search = params.get("q")?.trim() ?? "";
  const rawMedal = params.get("medalla") ?? "";
  const medal = MEDAL_FILTERS.includes(rawMedal as MedalFilter)
    ? (rawMedal as MedalFilter)
    : "";

  const filtered = directory.filter(
    (athlete) =>
      (!sport || athlete.sport === sport) &&
      (!delegation || athlete.delegationSlug === delegation) &&
      (!sex || athlete.sex === sex) &&
      (!medal ||
        (medal === "any"
          ? athlete.medals.total > 0
          : athlete.medals[medal] > 0)) &&
      (!search ||
        normalize(
          `${athlete.name} ${athlete.delegationName} ${athlete.sport}`,
        ).includes(normalize(search))),
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(Math.max(Number(params.get("pg")) || 1, 1), totalPages);
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  /** La ficha recuerda de dónde vino —filtros y página— para poder volver. */
  const profileHref = (id: string) => {
    const query = params.toString();
    const from = query ? `${HREF}?${query}` : HREF;
    return `/deportistas/${id}?desde=${encodeURIComponent(from)}`;
  };

  const sexLabel = (value: Sex) => t(`athletes.sex.${value}`);

  const hasFilters = !!(search || sport || delegation || sex || medal);
  const clearAll = () =>
    set({
      q: undefined,
      deporte: undefined,
      delegacion: undefined,
      sexo: undefined,
      medalla: undefined,
      pg: undefined,
    });

  const sheetActive = [sport, delegation, sex, medal].filter(Boolean).length;

  const selects = (
    <>
      <SelectField
        size="md"
        label={t("athletes.filter.sport")}
        placeholder={t("athletes.filter.sport")}
        value={sport}
        clearLabel={t("athletes.filter.clear", {
          filter: t("athletes.filter.sport"),
        })}
        options={DIRECTORY_SPORTS.map((name) => {
          const id = getSportByName(name)?.id;
          return {
            value: name,
            label: name,
            icon: id && (
              <SportPictogram
                sportId={id}
                name={name}
                size={22}
                className="size-5.5 object-contain"
              />
            ),
          };
        })}
        onChange={(value) => set({ deporte: value, pg: undefined })}
      />

      <SelectField
        size="md"
        label={t("athletes.filter.delegation")}
        placeholder={t("athletes.filter.delegation")}
        value={delegation}
        clearLabel={t("athletes.filter.clear", {
          filter: t("athletes.filter.delegation"),
        })}
        options={FINAL_DELEGATIONS.map(({ slug, name }) => ({
          value: slug,
          label: name,
        }))}
        onChange={(value) => set({ delegacion: value, pg: undefined })}
      />

      <SelectField
        size="md"
        label={t("athletes.filter.sex")}
        placeholder={t("athletes.filter.sex")}
        value={sex}
        clearLabel={t("athletes.filter.clear", {
          filter: t("athletes.filter.sex"),
        })}
        options={SEXES.map((value) => ({
          value,
          label: sexLabel(value),
        }))}
        onChange={(value) => set({ sexo: value, pg: undefined })}
      />

      <SelectField
        size="md"
        label={t("athletes.filter.medal")}
        placeholder={t("athletes.filter.medal")}
        value={medal}
        clearLabel={t("athletes.filter.clear", {
          filter: t("athletes.filter.medal"),
        })}
        options={withMedalIcons(
          MEDAL_FILTERS.map((value) => ({
            value,
            label: t(`athletes.medal.${value}`),
          })),
        )}
        onChange={(value) => set({ medalla: value, pg: undefined })}
      />
    </>
  );

  // Sin nada cargado se conserva el título de la página y el cuerpo es el estado vacío.
  if (etapa === "sin-contenido") {
    return (
      <section
        aria-label={t("athletes.heading")}
        className="overflow-clip rounded-container border border-border-soft bg-surface"
      >
        <EmptyState className="m-4 sm:m-6" message={t("athletes.noneLoaded")} />
      </section>
    );
  }

  return (
    <>
      {/* Por debajo de `lg`: buscador a la vista y los cuatro desplegables en la hoja
          «Filtros». Desde `lg`, todo en una fila. Cada filtro aplicado se enciende
          en verde y se quita con su «×»; «Limpiar» los quita todos. */}
      <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] gap-3 lg:grid-cols-[minmax(0,1.5fr)_repeat(4,minmax(0,1fr))_auto] lg:items-center">
        {/* Al enfocar el campo se abre una ayuda debajo; al escribir sobra y se
            cierra. `focus`/`blur` suben por el contenedor, así que no hace falta
            tocar `SearchBox`. */}
        <div
          className="relative"
          onFocus={(event) => {
            setSearchFocused(true);
            // Al volver al campo se relee su contenido: borrarlo con la «x» no
            // dispara `input`, y la ayuda se quedaría cerrada con el campo vacío.
            if (event.target instanceof HTMLInputElement) {
              setSearchTyped(event.target.value !== "");
            }
          }}
          onBlur={() => setSearchFocused(false)}
          onInput={(event) =>
            setSearchTyped((event.target as HTMLInputElement).value !== "")
          }
        >
          <SearchBox
            size="md"
            label={t("athletes.search")}
            placeholder={t("athletes.search")}
            describedBy={SEARCH_HINT_ID}
            defaultValue={get("q")}
            onSearch={(value) => set({ q: value, pg: undefined })}
            className={cn(
              "w-full transition-shadow duration-150 focus-within:border-green-500 focus-within:shadow-[0_0_0_1px_var(--color-green-500)] motion-reduce:transition-none",
              search &&
                "border-green-500 shadow-[0_0_0_1px_var(--color-green-500)]",
            )}
          />

          {searchFocused && !searchTyped && !search && (
            <p
              id={SEARCH_HINT_ID}
              className="animate-fade-rise absolute inset-x-0 top-full z-40 mt-2 rounded-container border border-border-soft bg-surface px-6 py-5 text-base leading-6 text-neutral-600 shadow-[0_12px_32px_rgba(40,40,52,0.12)]"
            >
              {t("athletes.search.hint")}
            </p>
          )}
        </div>

        <FilterSheet
          className="lg:hidden"
          active={sheetActive}
          canClear={hasFilters}
          onClear={clearAll}
        >
          {selects}
        </FilterSheet>
        <div className="hidden lg:contents">{selects}</div>

        <button
          type="button"
          disabled={!hasFilters}
          onClick={clearAll}
          aria-label={t("athletes.filter.clearAll")}
          title={t("athletes.filter.clearAll")}
          className="hidden size-11 items-center justify-center justify-self-start rounded-full border border-border-field text-ink-soft transition-colors hover:border-brand-primary hover:text-brand-primary disabled:cursor-default disabled:border-border disabled:text-neutral-400 lg:inline-flex"
        >
          <X aria-hidden className="size-4" />
        </button>
      </div>

      <section
        aria-label={t("athletes.heading")}
        className="overflow-clip rounded-container border border-border-soft bg-surface"
      >
        {filtered.length === 0 ? (
          <EmptyState
            className="m-4 sm:m-6"
            message={hasFilters ? t("state.emptyFiltered") : t("state.empty")}
          />
        ) : (
          <>
            {/* Hasta `lg` la tabla de seis columnas no cabe: una fila-tarjeta por
                deportista, toda ella enlace al perfil. */}
            <ul className="list-none divide-y divide-border-soft lg:hidden">
              {visible.map((athlete) => (
                <li
                  key={athlete.id}
                  className="relative flex min-h-16 items-center gap-3 px-4 py-3 text-neutral-900 transition-colors hover:bg-surface-muted"
                >
                  <SexBadge sex={athlete.sex} label={sexLabel(athlete.sex)} />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={profileHref(athlete.id)}
                      className="font-medium after:absolute after:inset-0 after:content-[''] focus-visible:underline"
                    >
                      {athlete.name}
                    </Link>
                    <p className="mt-0.5 text-sm text-neutral-600">
                      {athlete.delegationName} · {athlete.sport}
                    </p>
                  </div>
                  {athlete.medals.total > 0 && (
                    <span className="hidden items-center gap-1 sm:flex">
                      <MedalChips count={athlete.medals} className="text-sm" />
                    </span>
                  )}
                  <ChevronRight
                    aria-hidden
                    className="size-5 shrink-0 text-neutral-600"
                  />
                </li>
              ))}
            </ul>

            <table className="hidden w-full border-collapse text-left lg:table">
              <caption className="sr-only">{t("athletes.heading")}</caption>
              {/* overflow-clip en la tarjeta: con overflow-hidden el sticky del encabezado no se fija. */}
              <thead className="[&_th]:sticky [&_th]:top-header [&_th]:z-30">
                <tr>
                  <th scope="col" className={cn(TABLE_HEAD_CELL, "px-4")}>
                    {t("athletes.col.name")}
                  </th>
                  <th scope="col" className={cn(TABLE_HEAD_CELL, "px-2")}>
                    {t("athletes.col.sex")}
                  </th>
                  <th scope="col" className={cn(TABLE_HEAD_CELL, "px-2")}>
                    {t("athletes.col.delegation")}
                  </th>
                  <th scope="col" className={cn(TABLE_HEAD_CELL, "px-2")}>
                    {t("athletes.col.sport")}
                  </th>
                  <th scope="col" className={cn(TABLE_HEAD_CELL, "px-2")}>
                    {t("athletes.col.medals")}
                  </th>
                  <th scope="col" className={cn(TABLE_HEAD_CELL, "w-px px-4")}>
                    <span className="sr-only">
                      {t("athletes.profile.column")}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map((athlete) => (
                  <tr
                    key={athlete.id}
                    className="border-t border-border-soft text-sm text-neutral-900"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <SexBadge
                          sex={athlete.sex}
                          label={sexLabel(athlete.sex)}
                        />
                        <Link
                          href={profileHref(athlete.id)}
                          className="inline-flex min-h-11 min-w-0 items-center font-medium underline-offset-4 hover:underline focus-visible:underline"
                        >
                          {athlete.name}
                        </Link>
                      </div>
                    </td>
                    <td className="px-2 py-3">{sexLabel(athlete.sex)}</td>
                    <td className="px-2 py-3">
                      <span className="flex items-center gap-2">
                        {/* Decorativa: el nombre va al lado en texto. */}
                        <Image
                          src={`/images/delegaciones/${athlete.delegationSlug}.png`}
                          alt=""
                          width={24}
                          height={16}
                          className="h-4 w-6 rounded-[3px] border border-border-soft object-cover"
                        />
                        <Link
                          href={`/delegaciones/${athlete.delegationSlug}`}
                          className="inline-flex min-h-11 items-center underline-offset-4 hover:text-green-500 hover:underline focus-visible:underline"
                        >
                          {athlete.delegationName}
                        </Link>
                      </span>
                    </td>
                    <td className="px-2 py-3">
                      <SportTag sport={athlete.sport} link />
                    </td>
                    <td className="px-2 py-3">
                      {athlete.medals.total > 0 ? (
                        <span className="flex items-center gap-1">
                          <MedalChips
                            count={athlete.medals}
                            className="text-sm"
                          />
                        </span>
                      ) : (
                        <span className="text-neutral-600">
                          <span aria-hidden>—</span>
                          <span className="sr-only">
                            {t("athletes.medals.none")}
                          </span>
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={profileHref(athlete.id)}
                        aria-label={t("athletes.profile.viewOf", {
                          name: athlete.name,
                        })}
                        className="group inline-flex min-h-11 items-center gap-2 whitespace-nowrap text-sm font-semibold text-neutral-900"
                      >
                        <span className="transition-colors duration-150 group-hover:text-green-500">
                          {t("athletes.profile.view")}
                        </span>
                        <span className="flex size-8 items-center justify-center rounded-full border border-border-soft transition-all duration-150 group-hover:border-green-500 group-hover:bg-green-500 group-hover:text-white">
                          <ChevronRight aria-hidden className="size-4" />
                        </span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Flechas y campo a 44px: es un listado de dedo en móvil. */}
            <div className="flex justify-center border-t border-border-soft p-4">
              <PagePicker
                page={page}
                totalPages={totalPages}
                onChange={(next) => set({ pg: next === 1 ? undefined : next })}
                className="[&_button]:size-11 [&_input]:h-11 [&_input]:w-14 [&_input]:text-sm [&_label]:text-sm [&_p]:text-sm"
              />
            </div>
          </>
        )}
      </section>
    </>
  );
};

const SexBadge = ({ sex, label }: { sex: Sex; label: string }) => {
  const Icon = sex === "hombre" ? Mars : sex === "mujer" ? Venus : VenusAndMars;
  return (
    <span
      className={cn(
        "flex size-9 flex-none items-center justify-center rounded-control border border-border-soft",
        sex === "hombre"
          ? "text-brand-primary"
          : sex === "mujer"
            ? "text-accent-red"
            : "text-neutral-900",
      )}
    >
      <Icon aria-hidden className="size-4" />
      <span className="sr-only">{label}</span>
    </span>
  );
};
