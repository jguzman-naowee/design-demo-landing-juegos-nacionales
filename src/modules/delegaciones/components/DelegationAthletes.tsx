"use client";

import Link from "next/link";
import { useState } from "react";
import { SelectField } from "@/components/UX-UI/SelectField";
import { TABLE_HEAD_CELL } from "@/components/UX-UI/table";
import { cn } from "@/lib/utils";
import { withMedalIcons } from "@/shared/components/competition/sportOptions";
import { SportPictogram } from "@/components/UX-UI/SportIcon/SportPictogram";
import { useT } from "@/i18n/LocaleProvider";
import type { MedalCount } from "@/modules/competition/lookups";
import { MedalChips } from "@/shared/components/competition/MedalChips";
import { EmptyState } from "@/shared/components/EmptyState";

export interface DelegationAthlete {
  id: string;
  name: string;
  sport: string;
  sportId?: string;
  medals: MedalCount;
}

const PAGE_BUTTON =
  "inline-flex size-10 min-w-10 cursor-pointer items-center justify-center rounded-xl border text-sm font-extrabold disabled:cursor-default disabled:opacity-40";

const MEDAL_FILTERS = ["any", "gold", "silver", "bronze"] as const;
type MedalFilter = (typeof MEDAL_FILTERS)[number];

/** Deportistas de la delegación con filtro por deporte y medalla; «Ver todos» despliega el resto. */
export const DelegationAthletes = ({
  athletes,
  shown,
  directoryHref,
  caption,
  id,
  title,
  emptyMessage,
  className,
}: {
  athletes: DelegationAthlete[];
  shown: number;
  directoryHref: string;
  /** Leyenda accesible de la tabla. */
  caption: string;
  id: string;
  /** Título de la sección: va fuera de la tarjeta, con los filtros debajo. */
  title: string;
  emptyMessage: string;
  className?: string;
}) => {
  const t = useT();
  const [sport, setSport] = useState("");
  const [medal, setMedal] = useState<MedalFilter | "">("");
  const [page, setPage] = useState(0);

  const hasMedal = (athlete: DelegationAthlete, value: MedalFilter) =>
    value === "any" ? athlete.medals.total > 0 : athlete.medals[value] > 0;
  const matches = (
    athlete: DelegationAthlete,
    sportName: string,
    medalValue: MedalFilter | "",
  ) =>
    (!sportName || athlete.sport === sportName) &&
    (!medalValue || hasMedal(athlete, medalValue));

  // Cada filtro solo ofrece lo que tiene resultados con el otro ya aplicado.
  const sports = [
    ...new Set(
      athletes
        .filter((athlete) => matches(athlete, "", medal))
        .map((athlete) => athlete.sport),
    ),
  ].sort((a, b) => a.localeCompare(b, "es"));
  const medalOptions = MEDAL_FILTERS.filter((value) =>
    athletes.some((athlete) => matches(athlete, sport, value)),
  );
  const filtered = athletes.filter((athlete) => matches(athlete, sport, medal));
  const sportIds = new Map(
    athletes.flatMap((athlete) =>
      athlete.sportId ? [[athlete.sport, athlete.sportId] as const] : [],
    ),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / shown));
  // Un filtro que reduce la lista puede dejar la página fuera de rango.
  const current = Math.min(page, pages - 1);
  const visible = filtered.slice(current * shown, (current + 1) * shown);

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn("flex scroll-mt-24 flex-col gap-3", className)}
    >
      <h2
        id={`${id}-title`}
        className="pl-1 text-xl leading-7 font-extrabold text-ink"
      >
        {title}
      </h2>
      {athletes.length === 0 ? (
        <div className="rounded-[22px] bg-surface p-6">
          <EmptyState message={emptyMessage} />
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <SelectField
              size="md"
              label={t("athletes.filter.sport")}
              placeholder={t("athletes.filter.sport")}
              value={sport}
              clearLabel={t("athletes.filter.clear", {
                filter: t("athletes.filter.sport"),
              })}
              options={sports.map((name) => ({
                value: name,
                label: name,
                icon: sportIds.get(name) && (
                  <SportPictogram
                    sportId={sportIds.get(name)!}
                    name={name}
                    size={22}
                    className="size-5.5 object-contain"
                  />
                ),
              }))}
              onChange={(value) => {
                setSport(value);
                setPage(0);
              }}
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
                medalOptions.map((value) => ({
                  value,
                  label: t(`athletes.medal.${value}`),
                })),
              )}
              onChange={(value) => {
                setMedal(value as MedalFilter | "");
                setPage(0);
              }}
            />
          </div>

          <div className="overflow-hidden rounded-[22px] bg-surface">
            {filtered.length === 0 ? (
              <EmptyState message={t("state.emptyFiltered")} className="m-6" />
            ) : (
              <>
                {/* Debajo de sm, lista de dos líneas: la tabla de tres columnas partía nombre y deporte en 3 líneas. */}
                <ul className="flex list-none flex-col sm:hidden [&>li:nth-child(even)]:bg-surface-soft">
                  {visible.map((athlete) => (
                    <li key={athlete.id} className="px-4 py-1">
                      <Link
                        href={`/deportistas/${athlete.id}`}
                        className="inline-flex min-h-11 items-center font-bold text-ink underline-offset-4 hover:text-green-500 hover:underline"
                      >
                        {athlete.name}
                      </Link>
                      <p className="flex items-center justify-between gap-3 pb-2 text-sm text-ink-soft">
                        <span className="min-w-0">{athlete.sport}</span>
                        <span className="flex shrink-0 justify-end gap-1">
                          {athlete.medals.total > 0 ? (
                            <MedalChips count={athlete.medals} />
                          ) : (
                            <span className="text-neutral-600">—</span>
                          )}
                        </span>
                      </p>
                    </li>
                  ))}
                </ul>
                <div
                  role="region"
                  tabIndex={0}
                  aria-label={caption}
                  className="relative hidden overflow-x-auto sm:block"
                >
                  <table className="w-full border-separate border-spacing-0 text-sm">
                    <caption className="sr-only">{caption}</caption>
                    <thead>
                      <tr>
                        <th scope="col" className={cn(TABLE_HEAD_CELL, "px-6")}>
                          {t("athletes.col.name")}
                        </th>
                        <th scope="col" className={cn(TABLE_HEAD_CELL, "px-3")}>
                          {t("athletes.col.sport")}
                        </th>
                        <th
                          scope="col"
                          className={cn(TABLE_HEAD_CELL, "px-6 text-right")}
                        >
                          {t("athletes.col.medals")}
                        </th>
                      </tr>
                    </thead>
                    {/* Cebra: filas alternas sobre el fondo suave, como el calendario. */}
                    <tbody className="[&>tr:nth-child(even)>*]:bg-surface-soft">
                      {visible.map((athlete) => (
                        <tr key={athlete.id}>
                          <th
                            scope="row"
                            className="px-6 py-1 text-left font-normal"
                          >
                            <Link
                              href={`/deportistas/${athlete.id}`}
                              className="inline-flex min-h-11 items-center font-bold text-ink underline-offset-4 hover:text-green-500 hover:underline"
                            >
                              {athlete.name}
                            </Link>
                          </th>
                          <td className="px-3 py-1 text-ink-soft">
                            {athlete.sport}
                          </td>
                          <td className="px-6 py-1">
                            <span className="flex justify-end gap-1">
                              {athlete.medals.total > 0 ? (
                                <MedalChips count={athlete.medals} />
                              ) : (
                                <span className="text-neutral-600">—</span>
                              )}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 px-6 py-4">
              <Link
                href={directoryHref}
                className="inline-flex min-h-11 items-center font-semibold text-green-500 underline-offset-4 hover:underline"
              >
                {t("entity.delegation.viewAthletes")}
              </Link>
              {pages > 1 && (
                <nav
                  aria-label={t("delegationPage.athletesPager")}
                  className="flex items-center gap-2"
                >
                  <button
                    type="button"
                    onClick={() => setPage(current - 1)}
                    disabled={current === 0}
                    aria-label={t("sedes.pagePrev")}
                    className={cn(
                      PAGE_BUTTON,
                      "border-border-soft bg-surface text-neutral-900",
                    )}
                  >
                    ‹
                  </button>
                  {Array.from({ length: pages }, (_, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setPage(index)}
                      aria-label={t("sedes.page", { n: index + 1 })}
                      aria-current={index === current ? "page" : undefined}
                      className={cn(
                        PAGE_BUTTON,
                        index === current
                          ? "border-green-500 bg-green-500 text-white"
                          : "border-border-soft bg-surface text-neutral-900",
                      )}
                    >
                      {index + 1}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setPage(current + 1)}
                    disabled={current === pages - 1}
                    aria-label={t("sedes.pageNext")}
                    className={cn(
                      PAGE_BUTTON,
                      "border-border-soft bg-surface text-neutral-900",
                    )}
                  >
                    ›
                  </button>
                </nav>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
};
