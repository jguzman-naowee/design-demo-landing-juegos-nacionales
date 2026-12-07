"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Container } from "@/components/UX-UI/Container";
import { useLocale, useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import { type CompetitionData, createCompetitionQueries } from "@/modules/competition/core";
import type { Etapa } from "@/modules/competition/etapa";
import { useEtapa } from "@/modules/competition/useEtapa";
import { buildExplorerModel, type EventRow, type ExplorerModel } from "@/modules/competition/explorerModel";
import { LoadingVeil } from "@/shared/components/LoadingVeil";
import { EmptyState } from "@/shared/components/EmptyState";
import { buildDayStrip } from "@/shared/components/competition/buildDayStrip";
import { dataAtEtapa } from "@/shared/components/competition/dataAtEtapa";
import { DayStripCard, type DayStripItem } from "@/shared/components/competition/DayStrip";
import { SessionStatusPill } from "@/shared/components/competition/SessionStatusPill";
import { ExplorerDetail } from "./ExplorerDetail";
import { ExplorerFilters } from "./ExplorerFilters";
import { ExplorerGrid, ROW_LINK, useExplorerDays } from "./ExplorerGrid";
import { explorerHref } from "./explorerParts";

/** `part` si solo cambió un filtro o el día; `full` si cambió de nivel (deporte o prueba). */
const useUpdatePhase = (params: string, levelKey: string) => {
  const [phase, setPhase] = useState<"idle" | "part" | "full">("idle");
  const prev = useRef({ params, levelKey });
  useEffect(() => {
    if (prev.current.params === params) return;
    const full = prev.current.levelKey !== levelKey;
    prev.current = { params, levelKey };
    setPhase(full ? "full" : "part");
    const timer = setTimeout(() => setPhase("idle"), full ? 550 : 350);
    return () => clearTimeout(timer);
  }, [params, levelKey]);
  return phase;
};

/**
 * Calendario y resultados por niveles, en una sola tarjeta: deportes × días,
 * pruebas × días y una prueba con sus resultados. El nivel lo da la URL.
 */
export const CalendarExplorer = ({ hero, model }: { hero: ReactNode; model: ExplorerModel }) => {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const { query, level, sport, detail } = model;
  const phase = useUpdatePhase(useSearchParams().toString(), `${query.sportId ?? ""}|${query.eventId ?? ""}`);

  const days = useExplorerDays(model);
  const plural = (base: "explorer.events" | "explorer.finals" | "explorer.rounds", count: number) =>
    t(`${base}.${count === 1 ? "one" : "other"}`, { count });

  // Selector de días de una prueba: «Todos» y los días con rondas, con la franja de medalla si hay final.
  const detailDays: DayStripItem[] = detail
    ? [
        {
          day: 0,
          href: explorerHref(query, { day: 0 }),
          weekday: t("explorer.allDays").toLowerCase(),
          dayNum: String(detail.total),
          month: plural("explorer.rounds", detail.total).replace(/^\d+\s/, ""),
          label: `${t("explorer.allDays")}, ${plural("explorer.rounds", detail.total)}`,
          active: query.day === 0,
          hasData: detail.total > 0,
          inSport: detail.total > 0,
        },
        ...buildDayStrip(
          t,
          locale,
          query.day,
          (day) => explorerHref(query, { day }),
          (day) => detail.roundsByDay[day - 1] ?? 0,
          (day) => (detail.finalDays[day - 1] ? 1 : 0),
          true,
          model.today,
        ).filter((day) => !day.disabled),
      ]
    : [];

  const { sports, events } = model;
  const clearHref = explorerHref({ day: 0, sportId: query.sportId }, {});

  const empty = (count: number) =>
    count > 0 ? null : model.filtered ? (
      <EmptyState
        message={t("explorer.emptyFiltered")}
        action={
          <Link href={clearHref} scroll={false} className="rounded-full border border-border-field px-4 py-2 text-sm font-bold text-ink-soft hover:border-brand-primary hover:text-brand-primary">
            {t("explorer.clear")}
          </Link>
        }
      />
    ) : (
      <EmptyState message={t("explorer.empty")} />
    );

  const eventMeta = (event: EventRow) =>
    [
      plural("explorer.rounds", event.rounds),
      event.leader && (event.status === "finished" ? t("explorer.won", { name: event.leader }) : t("explorer.leads", { name: event.leader })),
    ].filter(Boolean).join(" · ");

  return (
    <div className="pb-6">
      {hero && <div className="mb-10 md:mb-14">{hero}</div>}
      <Container className="flex flex-col gap-6">
        <ExplorerFilters model={model} />

        <div className="relative rounded-container border border-border-soft bg-surface">
          <span role="status" className="sr-only">{phase === "idle" ? "" : t("explorer.updating")}</span>
          {sport && (
            <div className="flex flex-wrap items-center gap-3 border-b border-border-soft px-4 py-5 lg:px-5">
              {/* En móvil la vuelta va en su propia línea: el nombre del deporte necesita el ancho. */}
              <span className="basis-auto">
                <Link
                  href={explorerHref(query, { sportId: undefined, eventId: undefined, day: 0 })}
                  scroll={false}
                  aria-label={t("explorer.backAll")}
                  title={t("explorer.backAll")}
                  className="inline-flex size-11 items-center justify-center rounded-full border border-border text-brand-primary hover:border-brand-primary"
                >
                  <ChevronLeft aria-hidden className="size-5" />
                </Link>
              </span>
              {sport.pictogram && <Image src={sport.pictogram} alt="" width={96} height={96} className="size-11 object-contain" />}
              <span className="min-w-0 flex-1 ">
                <span className="block text-xl font-extrabold text-ink">{sport.name}</span>
                <span className="block text-sm text-ink-muted">
                  {[plural("explorer.events", sport.events), sport.venue].filter(Boolean).join(" · ")}
                </span>
              </span>
              {level === 3 && (
                <Link
                  href={explorerHref(query, { eventId: undefined, day: 0 })}
                  scroll={false}
                  className="inline-flex min-h-11 items-center gap-1 text-sm font-extrabold text-ink hover:underline"
                >
                  {t("explorer.backSport", { sport: sport.name })}
                  <ChevronRight aria-hidden className="size-3.5" />
                </Link>
              )}
              {level === 3 && <span aria-hidden className="h-5 w-px bg-border" />}
              <Link href={`/deportes/${sport.sportId}`} className="inline-flex min-h-11 items-center gap-1 text-sm font-extrabold text-brand-primary hover:underline">
                {t("explorer.sportFile")}
                <ChevronRight aria-hidden className="size-3.5" />
              </Link>
            </div>
          )}

          {level < 3 ? (
            <ExplorerGrid model={model} empty={empty(level === 1 ? sports.length : events.length)} updating={phase === "part"} />
          ) : (
            detail && (
              <div className="grid lg:grid-cols-[19rem_minmax(0,1fr)]">
                {/* Pruebas del deporte: cambiar de prueba no saca del calendario. */}
                <div className="hidden border-r border-border-soft lg:block">
                  <p className="border-b border-border-soft bg-surface-muted px-5 py-4 text-2xs font-extrabold tracking-eyebrow text-neutral-600 uppercase">
                    {t("explorer.col.events")}
                  </p>
                  <ul>
                    {events.map((row) => {
                      const current = row.eventId === detail.eventId;
                      return (
                        <li key={row.eventId}>
                          <Link
                            href={explorerHref(query, { eventId: row.eventId, day: 0 })}
                            scroll={false}
                            aria-current={current ? "page" : undefined}
                            className={cn(
                              ROW_LINK,
                              "flex flex-col gap-1 border-b border-border-soft px-5 py-3.5",
                              current && "bg-brand-primary-50 shadow-[inset_0_0_0_2px_var(--color-brand-primary)] hover:bg-brand-primary-50",
                            )}
                          >
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="font-extrabold text-ink">{row.name}</span>
                              <SessionStatusPill status={row.status} />
                            </span>
                            <span className="text-xs text-ink-soft">{row.gender} · {row.category}</span>
                            <span className="text-xs text-ink-muted">{eventMeta(row)}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  {empty(events.length)}
                </div>

                <div className="flex min-w-0 flex-col gap-4 p-4 lg:p-6">
                  <label className="flex flex-col gap-1.5 lg:hidden">
                    <span className="text-2xs font-extrabold tracking-eyebrow text-neutral-600 uppercase">{t("explorer.changeEvent")}</span>
                    <select
                      value={detail.eventId}
                      onChange={(event) => router.push(explorerHref(query, { eventId: event.target.value, day: 0 }), { scroll: false })}
                      className="h-11 w-full rounded-full border border-border-field bg-surface px-4 text-sm font-bold text-ink"
                    >
                      {model.events.map((row) => (
                        <option key={row.eventId} value={row.eventId}>{row.name} · {row.gender} · {row.category}</option>
                      ))}
                    </select>
                  </label>

                  <DayStripCard
                    bare
                    items={detailDays}
                    label={t("explorer.days")}
                    stickyLabel={t("competition.daysSticky")}
                    prevLabel={t("competition.prevDays")}
                    nextLabel={t("competition.nextDays")}
                  />

                  <div className="relative">
                    <ExplorerDetail detail={detail} days={days} />
                    <LoadingVeil on={phase === "part"} />
                  </div>
                </div>
              </div>
            )
          )}
          <LoadingVeil on={phase === "full"} />
        </div>

      </Container>
    </div>
  );
};

/**
 * Copia estática: sin servidor, la URL se lee aquí. Va dentro de `<Suspense>`.
 * `data` es el torneo terminado; aquí se recorta a la etapa. Sin contenido no pinta: lo hace la vista.
 */
export const ExplorerFromUrl = ({ hero, data }: { hero: ReactNode; data: CompetitionData }) => {
  const params = useSearchParams();
  const etapa: Etapa = useEtapa();
  if (etapa === "sin-contenido") return null;
  const model = buildExplorerModel(createCompetitionQueries(dataAtEtapa(data, etapa)), Object.fromEntries(params), etapa);
  return <CalendarExplorer hero={hero} model={model} />;
};
