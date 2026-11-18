"use client";

import { ChevronRight, Mars, Venus, VenusAndMars, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { SearchBox } from "@/components/UX-UI/SearchBox";
import { SelectField } from "@/components/UX-UI/SelectField";
import { useT } from "@/i18n/LocaleProvider";
import { EmptyState } from "@/shared/components/EmptyState";
import { PagePicker } from "@/shared/components/PagePicker";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { cn } from "@/lib/utils";
import { SportTag } from "./SportTag";
import { FINAL_DELEGATIONS } from "@/modules/competition/lookups";
import {
  DIRECTORY,
  DIRECTORY_SEXES,
  DIRECTORY_SPORTS,
  type Sex,
} from "../data";

const PAGE_SIZE = 25;
const HREF = "/deportistas";
const SEARCH_HINT_ID = "athletes-search-hint";
const SEXES: Sex[] = DIRECTORY_SEXES;

/** Sin tildes y en minúsculas; mismo criterio que el resto de buscadores. */
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/**
 * Listado de deportistas con filtros por deporte, delegación y sexo, buscador y
 * paginación. Todo en el navegador y con la URL como estado, igual que
 * `SportsBrowser`: la copia estática no tiene servidor que filtre.
 *
 * Las columnas Sexo, Departamento y Prueba se pliegan en móvil bajo el nombre.
 */
export const AthletesBrowser = () => {
  const t = useT();
  const params = useSearchParams();
  const { get, set } = useUrlFilters();
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchTyped, setSearchTyped] = useState(false);

  const sport = params.get("deporte") ?? "";
  const delegation = params.get("delegacion") ?? "";
  const rawSex = params.get("sexo") ?? "";
  const sex = SEXES.includes(rawSex as Sex) ? (rawSex as Sex) : "";
  const search = params.get("q")?.trim() ?? "";

  const filtered = DIRECTORY.filter(
    (athlete) =>
      (!sport || athlete.sport === sport) &&
      (!delegation || athlete.delegationSlug === delegation) &&
      (!sex || athlete.sex === sex) &&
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

  const hasFilters = !!(search || sport || delegation || sex);
  const clearAll = () =>
    set({
      q: undefined,
      deporte: undefined,
      delegacion: undefined,
      sexo: undefined,
      pg: undefined,
    });

  return (
    <>
      {/* Debajo del subtítulo de la página: qué tramo de la lista se ve y de
          cuántos. Cambia con la página y con los filtros. */}
      <p
        aria-live="polite"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-surface-muted px-3.5 py-1.5 text-sm text-neutral-600"
      >
        <span aria-hidden className="size-2 rounded-full bg-green-500" />
        <span>
          {filtered.length === 0
            ? t("athletes.showingNone")
            : t("athletes.showing", {
                from: (page - 1) * PAGE_SIZE + 1,
                to: Math.min(page * PAGE_SIZE, filtered.length),
                total: filtered.length,
              })}
        </span>
      </p>

      {/* Una sola tarjeta: filtros y tabla; la paginación va al pie. */}
      <section
        aria-label={t("athletes.heading")}
        className="mt-4 overflow-clip rounded-container border border-border-soft bg-surface"
      >
        {/* Filtros: buscador y tres desplegables en una fila. Cada uno se enciende
          en verde cuando está aplicado y se quita con su «×»; «Limpiar» los
          quita todos y solo aparece si hay alguno. */}
        <div className="px-4 py-5 sm:px-6">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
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
                  className="animate-fade-rise absolute inset-x-0 top-full z-10 mt-2 rounded-container border border-border-soft bg-surface px-6 py-5 text-base leading-6 text-neutral-600 shadow-[0_12px_32px_rgba(40,40,52,0.12)]"
                >
                  {t("athletes.search.hint")}
                </p>
              )}
            </div>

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
              label={t("athletes.filter.sport")}
              placeholder={t("athletes.filter.sport")}
              value={sport}
              clearLabel={t("athletes.filter.clear", {
                filter: t("athletes.filter.sport"),
              })}
              options={DIRECTORY_SPORTS.map((name) => ({
                value: name,
                label: name,
              }))}
              onChange={(value) => set({ deporte: value, pg: undefined })}
            />
          </div>

          <div className="mt-4 flex justify-end empty:hidden">
            {hasFilters && (
              <button
                type="button"
                onClick={clearAll}
                className="animate-fade-rise inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-600 transition-colors hover:text-green-500"
              >
                <X aria-hidden className="size-4" />
                {t("athletes.filter.clearAll")}
              </button>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            className="m-4 sm:m-6"
            message={
              search || sport || delegation || sex
                ? t("state.emptyFiltered")
                : t("state.empty")
            }
          />
        ) : (
          <>
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">{t("athletes.heading")}</caption>
              {/* overflow-clip en la tarjeta: con overflow-hidden el sticky del encabezado no se fija. */}
              <thead className="text-sm text-neutral-900 [&_th]:sticky [&_th]:top-header [&_th]:z-30 [&_th]:border-b [&_th]:border-border-soft [&_th]:bg-surface-muted [&_th]:shadow-[0_8px_8px_-8px_rgba(20,24,50,0.25)]">
                <tr>
                  <th scope="col" className="px-4 py-3.5 font-semibold">
                    {t("athletes.col.name")}
                  </th>
                  <th
                    scope="col"
                    className="hidden px-2 py-3.5 font-semibold md:table-cell"
                  >
                    {t("athletes.col.sex")}
                  </th>
                  <th
                    scope="col"
                    className="hidden px-2 py-3.5 font-semibold md:table-cell"
                  >
                    {t("athletes.col.delegation")}
                  </th>
                  <th
                    scope="col"
                    className="hidden px-2 py-3.5 font-semibold sm:table-cell"
                  >
                    {t("athletes.col.sport")}
                  </th>
                  <th scope="col" className="w-px px-4 py-3.5">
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
                        <div className="min-w-0">
                          <Link
                            href={profileHref(athlete.id)}
                            className="font-medium underline-offset-4 hover:underline focus-visible:underline"
                          >
                            {athlete.name}
                          </Link>
                          {/* Solo móvil: lo que las columnas ocultas dirían. */}
                          <p className="mt-0.5 text-xs text-neutral-600 md:hidden">
                            {athlete.delegationName} · {athlete.sport}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-2 py-3 md:table-cell">
                      {sexLabel(athlete.sex)}
                    </td>
                    <td className="hidden px-2 py-3 md:table-cell">
                      <span className="flex items-center gap-2">
                        {/* Decorativa: el nombre va al lado en texto. */}
                        <Image
                          src={`/images/delegaciones/${athlete.delegationSlug}.png`}
                          alt=""
                          width={24}
                          height={16}
                          className="h-4 w-6 rounded-[3px] border border-border-soft object-cover"
                        />
                        <span>{athlete.delegationName}</span>
                      </span>
                    </td>
                    <td className="hidden px-2 py-3 sm:table-cell">
                      <SportTag sport={athlete.sport} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={profileHref(athlete.id)}
                        aria-label={t("athletes.profile.viewOf", {
                          name: athlete.name,
                        })}
                        className="group inline-flex items-center gap-2 whitespace-nowrap text-xs font-semibold text-neutral-900"
                      >
                        <span className="hidden transition-colors duration-150 group-hover:text-green-500 sm:inline">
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

            <div className="flex justify-center border-t border-border-soft p-4">
              <PagePicker
                page={page}
                totalPages={totalPages}
                onChange={(next) => set({ pg: next === 1 ? undefined : next })}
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
