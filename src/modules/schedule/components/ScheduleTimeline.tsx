"use client";

import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { SelectField } from "@/components/UX-UI/SelectField";
import type { TranslationKey } from "@/i18n/dictionary";
import { useLocale, useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import { FINAL_START_DATE } from "@/modules/competition/constants";
import { hoyReal } from "@/modules/competition/etapa";
import {
  addDays,
  addMonths,
  dayMs,
  daysBetween,
  type GamesSchedule,
  monthOf,
  monthsBetween,
  type PhaseFamily,
  type PhaseStatus,
  phaseStatuses,
  weekdayMon0,
} from "../gamesSchedule";
import { PHASE_COLOR, phaseBands } from "../phaseColors";
import {
  longDate,
  monthShort,
  rangeParts,
  shortDate,
} from "../scheduleFormat";
import { Medal } from "@/shared/components/competition/Medal";
import { LoadingVeil, veilMs } from "@/shared/components/LoadingVeil";
import { ScrollRegion } from "@/shared/components/competition/ScrollRegion";
import { LegendDisclosure } from "./LegendDisclosure";

type Filter = "all" | "ins" | "comp" | "act";
type Zoom = "cycle" | "games";
type BarTone = PhaseStatus | "games" | "para" | "sport" | "paraSport";

interface Bar {
  from: string;
  /** Último día, incluido. */
  to: string;
  tone: BarTone;
  /** Color de la familia de fase; el estado lo da la intensidad del relleno. */
  family?: PhaseFamily;
  tbc?: boolean;
  text?: string;
  /** Segunda línea dentro de la franja (fechas). */
  sub?: string;
}

type Row =
  | {
      kind: "bar";
      id: string;
      label: string;
      sub: string;
      sr: string;
      bar: Bar;
      finals: { date: string; title: string }[];
    }
  | {
      kind: "milestone";
      id: string;
      label: string;
      sub: string;
      sr: string;
      date: string;
      text: string;
    }
  | { kind: "empty"; id: string; label: string; message: string };

interface Group {
  id: string;
  label: string;
  rows: Row[];
}

// Estado en gris para la leyenda; en las barras se aplica sobre el color de la fase.
const TONE: Record<BarTone, string> = {
  active: "bg-neutral-600 text-white",
  next: "border-2 border-neutral-600 bg-surface-muted text-ink",
  upcoming: "border border-neutral-600 bg-surface-muted text-ink",
  closed: "bg-divider text-ink-soft",
  // Los Juegos en dorado: degradado de la medalla, con tinta oscura para el contraste.
  games:
    "bg-linear-to-b from-medal-gold-soft via-medal-gold-light to-accent-yellow text-medal-gold-ink",
  para: cn(PHASE_COLOR.para.solid, "text-white"),
  sport: cn(
    "border text-ink",
    PHASE_COLOR.games.soft,
    PHASE_COLOR.games.border,
  ),
  paraSport: cn(
    "border text-ink",
    PHASE_COLOR.para.soft,
    PHASE_COLOR.para.border,
  ),
};

const barClass = (bar: Bar) => {
  if (!bar.family || bar.tone === "closed") return TONE[bar.tone];
  const c = PHASE_COLOR[bar.family];
  if (bar.tone === "active") return cn(c.solid, "text-white");
  return cn(
    c.soft,
    c.border,
    "text-ink",
    bar.tone === "next" ? "border-2" : "border",
  );
};

// Apertura por confirmar: borde izquierdo punteado, la señal no es solo el color.
const TBC = "border-l-[3px] border-l-neutral-600 [border-left-style:dashed]";

const LEGEND: { key: TranslationKey; swatch: string }[] = [
  { key: "schedule.legend.active", swatch: TONE.active },
  { key: "schedule.legend.next", swatch: TONE.next },
  { key: "schedule.legend.scheduled", swatch: TONE.upcoming },
  { key: "schedule.legend.closed", swatch: TONE.closed },
  { key: "schedule.legend.tbc", swatch: cn("bg-surface-muted", TBC) },
];

/** Información de una barra, final o hito: se muestra en una tarjeta al pulsarlo. */
interface Tip {
  anchor: HTMLElement;
  title: string;
  lines: string[];
}

/** Tarjeta flotante anclada al elemento pulsado; se cierra con Escape, clic fuera o al desplazar. */
const TipCard = ({
  tip,
  onClose,
  label,
}: {
  tip: Tip;
  onClose: () => void;
  label: string;
}) => {
  const card = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const box = tip.anchor.getBoundingClientRect();
    const el = card.current;
    if (!el) return;
    const left = Math.max(
      8,
      Math.min(
        box.left + box.width / 2 - el.offsetWidth / 2,
        window.innerWidth - el.offsetWidth - 8,
      ),
    );
    const below = box.bottom + 8;
    const top =
      below + el.offsetHeight > window.innerHeight - 8
        ? box.top - el.offsetHeight - 8
        : below;
    el.style.left = `${left}px`;
    el.style.top = `${Math.max(8, top)}px`;
  }, [tip]);

  useEffect(() => {
    const close = (event: Event) => {
      const target = event.target as Node;
      if (card.current?.contains(target) || tip.anchor.contains(target)) return;
      onClose();
    };
    const key = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", close, { capture: true, passive: true });
    window.addEventListener("resize", onClose);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", close, { capture: true });
      window.removeEventListener("resize", onClose);
    };
  }, [tip, onClose]);

  return createPortal(
    <div
      ref={card}
      role="dialog"
      aria-label={label}
      className="animate-pop-in fixed z-[80] w-72 max-w-[calc(100vw-1rem)] rounded-2xl border border-border bg-surface p-4 shadow-[0_12px_32px_rgba(24,30,71,0.16)]"
    >
      <p className="text-sm leading-5 font-extrabold text-ink">{tip.title}</p>
      <ul className="mt-2 flex flex-col gap-1">
        {tip.lines.map((line) => (
          <li key={line} className="text-sm leading-5 text-neutral-600">
            {line}
          </li>
        ))}
      </ul>
    </div>,
    document.body,
  );
};

const weekdayShort = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" })
    .format(dayMs(iso))
    .replace(".", "");

// Columna pegada angosta en móvil: con 11rem quedaba la mitad del ancho para la línea.
const LABEL_COL = "w-(--tl-label)";
const LABEL_OFFSET = "left-(--tl-label)";

interface ScheduleTimelineProps {
  schedule: GamesSchedule;
  today: string;
  /** Selector Línea de tiempo/Mes, en línea con los controles. */
  switcher?: ReactNode;
  /** Grilla deportes × días de calendario-resultados: reemplaza las barras en «Los Juegos». */
  gamesGrid?: ReactNode;
}

const noSubscribe = () => () => {};

/** Línea de tiempo: todo el ciclo por meses o los días de competencia, un deporte por fila. */
export const ScheduleTimeline = ({
  schedule,
  today: scenarioToday,
  switcher,
  gamesGrid,
}: ScheduleTimelineProps) => {
  const t = useT();
  const locale = useLocale();
  const [filter, setFilter] = useState<Filter>("all");
  const [zoomPick, setZoom] = useState<Zoom>("cycle");
  // Velo de carga: entero al cambiar el zoom (cambia todo el eje), parcial al filtrar.
  const [veil, setVeil] = useState<"idle" | "part" | "full">("idle");
  const frame = useRef<HTMLDivElement>(null);
  const veilTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const flash = (kind: "part" | "full") => {
    clearTimeout(veilTimer.current);
    setTip(null);
    setVeil(kind);
    veilTimer.current = setTimeout(() => setVeil("idle"), veilMs[kind]);
  };
  const [tip, setTip] = useState<Tip | null>(null);
  const showTip = (anchor: HTMLElement, title: string, lines: string[]) =>
    setTip((current) =>
      current?.anchor === anchor
        ? null
        : { anchor, title, lines: lines.filter(Boolean) },
    );
  const { phases, competitions, events } = schedule;
  const hasGames = competitions.length > 0;
  const zoom: Zoom = hasGames ? zoomPick : "cycle";
  const asGrid = zoom === "games" && !!gamesGrid;
  // El ciclo marca «Hoy» en la fecha real; los días de competencia siguen el escenario de la demo.
  const realToday = useSyncExternalStore(noSubscribe, hoyReal, () => scenarioToday);
  const today = zoom === "cycle" ? realToday : scenarioToday;

  // ── Rango ──────────────────────────────────────────────────────────────
  // Deportes en orden alfabético (sin tildes), no en el del calendario.
  const byName = (x: { sport: string }, y: { sport: string }) =>
    x.sport.localeCompare(y.sport, "es");
  const national = competitions.filter((c) => !c.para).sort(byName);
  const para = competitions.filter((c) => c.para).sort(byName);
  const compStart = competitions.map((c) => c.start).sort()[0];
  const compEnd = competitions
    .map((c) => c.end)
    .sort()
    .at(-1);
  const allDates = [
    ...phases.flatMap((p) => [p.start, p.end]),
    ...competitions.flatMap((c) => [c.start, c.end]),
    ...events.map((e) => e.date),
    today,
  ].sort();
  const firstMonth =
    zoom === "games" && compStart ? monthOf(compStart) : monthOf(allDates[0]);
  const lastMonth =
    zoom === "games" && compEnd ? monthOf(compEnd) : monthOf(allDates.at(-1)!);
  const start = `${firstMonth}-01`;
  // Un mes de aire al final del ciclo para que los últimos rótulos no queden pegados al borde.
  const end = `${addMonths(lastMonth, zoom === "cycle" ? 2 : 1)}-01`;
  const span = dayMs(end) - dayMs(start);
  const pct = (iso: string) => ((dayMs(iso) - dayMs(start)) / span) * 100;
  const clamp = (v: number) => Math.min(Math.max(v, 0), 100);
  const inRange = (from: string, to: string) => to >= start && from < end;
  // En la vista por días, rombos y «Hoy» van al centro de su día.
  const point = (iso: string) =>
    zoom === "games" ? (pct(iso) + pct(addDays(iso, 1))) / 2 : pct(iso);

  // «1–30 mar»; si cruza de mes, «15 may–14 jun».
  const shortSpan = (from: string, to: string) => {
    const day = (iso: string) => Number(iso.slice(8));
    const mon = (iso: string) => monthShort(iso.slice(0, 7), locale).toLowerCase();
    return from.slice(0, 7) === to.slice(0, 7)
      ? `${day(from)}–${day(to)} ${mon(to)}`
      : `${day(from)} ${mon(from)}–${day(to)} ${mon(to)}`;
  };

  const range = (from: string, to: string) =>
    from === to
      ? longDate(from, locale)
      : t("schedule.range", rangeParts(from, to, locale));

  // ── Filas ──────────────────────────────────────────────────────────────
  const statuses = phaseStatuses(phases, today);
  const phaseRows: Row[] = phases
    .map((p, i) => ({ p, status: statuses[i] }))
    .filter(({ p }) => inRange(p.start, p.end))
    .map(({ p, status }) => ({
      kind: "bar",
      id: p.id,
      label: p.title,
      sub: [p.track, t(`schedule.tl.status.${status}`)]
        .filter(Boolean)
        .join(" · "),
      // «Por confirmar» solo tiene sentido si la apertura aún no llega.
      sr:
        p.startTbc && p.start > today
          ? t("schedule.tl.srRangeTbc", {
              from: longDate(p.start, locale),
              to: longDate(p.end, locale),
            })
          : t("schedule.tl.srRange", {
              from: longDate(p.start, locale),
              to: longDate(p.end, locale),
            }),
      bar: {
        from: p.start,
        to: p.end,
        tone: status,
        family: p.family,
        tbc: p.startTbc && p.start > today,
        text: zoom === "cycle" ? [p.title, p.trackShort].filter(Boolean).join(" · ") : undefined,
        sub:
          zoom !== "cycle"
            ? undefined
            : daysBetween(p.start, p.end) > 120
              ? t("schedule.tl.closes", { date: longDate(p.end, locale) })
              : shortSpan(p.start, p.end),
      },
      finals: [],
    }));

  const finalsLabel = (n: number) =>
    n === 1 ? t("schedule.tl.finals.one") : t("schedule.tl.finals.many", { n });
  const sportRow = (c: (typeof competitions)[number]): Row => ({
    kind: "bar",
    id: c.id,
    label: c.sport,
    sub: [c.place, c.finals.length ? finalsLabel(c.finals.length) : ""]
      .filter(Boolean)
      .join(" · "),
    sr: range(c.start, c.end),
    bar: { from: c.start, to: c.end, tone: c.para ? "paraSport" : "sport" },
    finals: c.finals.map((date) => ({
      date,
      title: t("schedule.tl.finalTitle", {
        sport: c.sport,
        date: shortDate(date, locale),
      }),
    })),
  });
  const branchRow = (
    id: string,
    label: string,
    items: typeof competitions,
    tone: BarTone,
    empty: string,
  ): Row => {
    if (!items.length) return { kind: "empty", id, label, message: empty };
    const from = items.map((c) => c.start).sort()[0];
    const to = items
      .map((c) => c.end)
      .sort()
      .at(-1)!;
    const sub = range(from, to);
    return {
      kind: "bar",
      id,
      label,
      sub,
      sr: range(from, to),
      bar: { from, to, tone },
      finals: [],
    };
  };

  const milestones: Row[] = events
    .filter((e) => e.milestone && e.date >= start && e.date < end)
    .map((e) => ({
      kind: "milestone",
      id: e.id,
      label: e.short,
      // Antes de la inauguración la fecha sigue siendo una estimación.
      sub: e.kind === "ceremony" && today < FINAL_START_DATE ? `${e.meta} · ${t("dateTbc.title")}` : e.meta,
      sr: longDate(e.date, locale),
      date: e.date,
      text: longDate(e.date, locale),
    }));

  const groups: Group[] = [];
  const show = (f: Filter) => filter === "all" || filter === f;
  if (show("ins") && phaseRows.length)
    groups.push({
      id: "ins",
      label: t("schedule.tl.group.ins"),
      rows: phaseRows,
    });
  if (show("comp")) {
    if (zoom === "games") {
      groups.push({
        id: "nat",
        label: t("schedule.tl.group.compNational"),
        rows: national.length
          ? national.map(sportRow)
          : [
              {
                kind: "empty",
                id: "nat-empty",
                label: t("schedule.tl.national"),
                message: t("schedule.tl.compEmpty"),
              },
            ],
      });
      groups.push({
        id: "para",
        label: t("schedule.tl.group.compPara"),
        rows: para.length
          ? para.map(sportRow)
          : [
              {
                kind: "empty",
                id: "para-empty",
                label: t("schedule.tl.para"),
                message: t("schedule.tl.paraEmpty"),
              },
            ],
      });
    } else {
      groups.push({
        id: "comp",
        label: t("schedule.tl.group.comp"),
        rows: hasGames
          ? [
              branchRow(
                "nat",
                t("schedule.tl.national"),
                national,
                "games",
                t("schedule.tl.compEmpty"),
              ),
              branchRow(
                "para",
                t("schedule.tl.para"),
                para,
                "para",
                t("schedule.tl.paraEmpty"),
              ),
            ]
          : [
              {
                kind: "empty",
                id: "comp-empty",
                label: t("schedule.tl.bothBranches"),
                message: t("schedule.tl.compEmpty"),
              },
            ],
      });
    }
  }
  // Los hitos van en una franja bajo el eje, no en un grupo con fila por hito.
  const lane = show("act") ? milestones : [];
  // Hitos cercanos se apilan en dos pisos para que sus rótulos no se pisen.
  const laneTier = lane.map((m, i) =>
    i > 0 &&
    m.kind === "milestone" &&
    lane[i - 1].kind === "milestone" &&
    pct(m.date) - pct((lane[i - 1] as { date: string }).date) < 14
      ? 1
      : 0,
  );

  // ── Escala ─────────────────────────────────────────────────────────────
  const units =
    zoom === "cycle"
      ? Array.from(
          { length: monthsBetween(firstMonth, lastMonth) + 1 },
          (_, i) => {
            const month = addMonths(firstMonth, i);
            return {
              key: month,
              label: monthShort(month, locale),
              // El año solo donde arranca: la primera columna y cada enero.
              top: i === 0 || month.endsWith("-01") ? month.slice(0, 4) : "",
              strong: month.endsWith("-01"),
              weekend: false,
              current: month === monthOf(today),
            };
          },
        )
      : Array.from({ length: daysBetween(start, end) }, (_, i) => {
          const day = addDays(start, i);
          const dow = weekdayMon0(day);
          return {
            key: day,
            label: String(Number(day.slice(8))),
            top: weekdayShort(day, locale),
            strong: dow === 0,
            weekend: dow >= 5,
            current: day === today,
          };
        });
  const todayPos = point(today);
  const showToday = todayPos >= 0 && todayPos <= 100;

  // Abre centrado en hoy: sin esto el móvil arranca en el primer mes del ciclo.
  useEffect(() => {
    const el = frame.current?.querySelector<HTMLElement>("[role=region]");
    if (!el || !showToday) return;
    const label = el.querySelector<HTMLElement>("[data-tl-label]")?.offsetWidth ?? 0;
    el.scrollLeft = (todayPos / 100) * (el.scrollWidth - label) - (el.clientWidth - label) / 2;
  }, [asGrid, showToday, todayPos]);

  const filters: { id: Filter; key: TranslationKey }[] = [
    { id: "all", key: "schedule.filter.all" },
    { id: "ins", key: "schedule.filter.ins" },
    { id: "comp", key: "schedule.filter.comp" },
    { id: "act", key: "schedule.filter.act" },
  ];
  // Lo que no tiene datos no se dibuja: fuera filas vacías y grupos que se quedan sin filas.
  const visible = groups
    .map((g) => ({ ...g, rows: g.rows.filter((r) => r.kind !== "empty") }))
    .filter((g) => g.rows.length > 0);
  const noRows = visible.length === 0 && lane.length === 0;

  return (
    <section aria-labelledby="tl-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="tl-title" className="sr-only">
          {t("schedule.view.timeline")}
        </h2>
        {switcher}
        <div className="flex flex-wrap items-center gap-3">
          {hasGames && (
            <div
              role="group"
              aria-label={t("schedule.tl.zoomLabel")}
              className="inline-flex gap-1 rounded-control border border-neutral-300 p-1"
            >
              {(["cycle", "games"] as const).map((z) => (
                <button
                  key={z}
                  type="button"
                  aria-pressed={zoom === z}
                  onClick={() => {
                    if (z !== zoom) flash("full");
                    setZoom(z);
                  }}
                  className={cn(
                    "min-h-11 rounded-lg px-3.5 text-sm font-bold",
                    zoom === z
                      ? "bg-brand-primary text-white"
                      : "text-ink hover:bg-surface-muted",
                  )}
                >
                  {t(`schedule.tl.zoom.${z}`)}
                </button>
              ))}
            </div>
          )}
          {!asGrid && (
            <SelectField
              size="md"
              label={t("schedule.tl.filterLabel")}
              placeholder={t("schedule.filter.all")}
              value={filter === "all" ? "" : filter}
              options={filters
                .filter((f) => f.id !== "all")
                .map((f) => ({ value: f.id, label: t(f.key) }))}
              onChange={(value) => {
                flash("part");
                setFilter((value || "all") as Filter);
              }}
            />
          )}
        </div>
      </div>

      {asGrid ? (
        <div className="relative rounded-container border border-border-soft bg-surface">
          {gamesGrid}
          <LoadingVeil on={veil !== "idle"} />
        </div>
      ) : (
        <>
          <div ref={frame} className="relative">
            <ScrollRegion
              label={t("schedule.tl.region")}
              className="rounded-container border border-border-soft bg-surface"
              scrollerClassName="md:no-scrollbar"
              pan
            >
              {/* Ancho por columna: con más aire la tabla se recorre con scroll horizontal en vez de apretarse. */}
              <div
                className="relative [--tl-label:7rem] md:[--tl-label:16rem]"
                style={{
                  minWidth: `calc(${units.length * (zoom === "cycle" ? 12 : 2.75)}rem + var(--tl-label))`,
                }}
              >
                <div
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute inset-y-0 right-0 flex",
                    LABEL_OFFSET,
                  )}
                >
                  {units.map((u) => (
                    <div
                      key={u.key}
                      className={cn(
                        "min-w-0 flex-1 border-l",
                        u.strong ? "border-neutral-300" : "border-border-soft",
                        u.weekend && "bg-surface-muted/60",
                      )}
                    />
                  ))}
                </div>

                {/* Mismo lenguaje que las hojas de día de calendario-resultados. */}
                <div className="relative flex h-24 border-b border-border-soft bg-surface-muted">
                  <div
                    data-tl-label
                    className={cn(
                      "sticky left-0 z-20 flex shrink-0 items-end border-r border-border-soft bg-surface-muted px-3 pb-3 text-xs font-extrabold tracking-eyebrow text-neutral-600 uppercase md:px-5",
                      LABEL_COL,
                    )}
                  >
                    {t(
                      zoom === "games"
                        ? "schedule.tl.colGames"
                        : "schedule.tl.colCycle",
                    )}
                  </div>
                  <div aria-hidden className="flex min-w-0 flex-1">
                    {units.map((u) => (
                      <div
                        key={u.key}
                        className={cn(
                          "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 border-l leading-none",
                          u.current
                            ? "border-green-500-dark bg-green-500 text-white"
                            : cn(
                                "text-ink",
                                u.strong
                                  ? "border-neutral-300"
                                  : "border-border-soft",
                              ),
                        )}
                      >
                        <span
                          className={cn(
                            "h-3.5 text-xs",
                            u.current
                              ? "font-extrabold tracking-wide uppercase"
                              : "font-semibold text-neutral-600 capitalize",
                          )}
                        >
                          {u.current ? t("schedule.tl.todayShort") : u.top}
                        </span>
                        <span
                          className={cn(
                            "font-semibold capitalize tabular-nums",
                            zoom === "cycle" ? "text-sm" : "text-xs",
                            !u.current && u.weekend && "text-neutral-600",
                          )}
                        >
                          {u.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {lane.length > 0 && (
                  <div
                    className={cn(
                      "relative flex border-b border-border-soft bg-surface-faint",
                      laneTier.includes(1) ? "h-16" : "h-10",
                    )}
                  >
                    <span
                      className={cn(
                        "sticky left-0 z-20 flex h-full shrink-0 items-center bg-surface-faint px-3 text-xs md:px-4 font-bold tracking-label text-brand-primary-dark uppercase",
                        LABEL_COL,
                      )}
                    >
                      {t("schedule.tl.group.act")}
                    </span>
                    <ul className="relative min-w-0 flex-1">
                      {lane.map((m, i) =>
                        m.kind === "milestone" ? (
                          <li
                            key={m.id}
                            style={{
                              left: `calc(${point(m.date)}% - 7px)`,
                              top: laneTier[i] ? "2.25rem" : "0.75rem",
                            }}
                            className="absolute"
                          >
                            <button
                              type="button"
                              aria-haspopup="dialog"
                              onClick={(event) =>
                                showTip(event.currentTarget, m.label, [
                                  m.sub,
                                  m.text,
                                ])
                              }
                              className="flex cursor-pointer items-center gap-2 rounded-md hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                            >
                              <span
                                aria-hidden
                                className="size-3.5 rotate-45 bg-brand-accent"
                              />
                              <span className="text-xs font-bold whitespace-nowrap text-ink">
                                {m.label}
                                <span className="sr-only"> · {m.sr}</span>
                              </span>
                            </button>
                          </li>
                        ) : null,
                      )}
                    </ul>
                  </div>
                )}

                {noRows ? (
                  <p className="px-4 py-6 text-sm text-ink-soft">
                    {t("schedule.tl.filterEmpty")}
                  </p>
                ) : (
                  visible.map((g) => (
                    <div key={g.id}>
                      <h3 className="relative flex h-10 items-center bg-surface-muted/70">
                        <span
                          className={cn(
                            "sticky left-0 z-20 flex h-full shrink-0 items-center bg-surface-muted px-3 text-xs md:px-4 font-bold tracking-label text-brand-primary-dark uppercase",
                            LABEL_COL,
                          )}
                        >
                          {g.label}
                        </span>
                      </h3>
                      <ul>
                        {g.rows.map((r) => (
                          <TimelineRow
                            key={r.id}
                            row={r}
                            pct={pct}
                            point={point}
                            clamp={clamp}
                            onPick={showTip}
                          />
                        ))}
                      </ul>
                    </div>
                  ))
                )}

                {showToday && (
                  <div
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute top-24 right-0 bottom-0 z-10",
                      LABEL_OFFSET,
                    )}
                  >
                    <div
                      className="absolute inset-y-0 w-0.5 bg-green-500"
                      style={{ left: `${todayPos}%` }}
                    />
                  </div>
                )}
              </div>
            </ScrollRegion>
            <LoadingVeil on={veil !== "idle"} />
          </div>

          {tip && (
            <TipCard tip={tip} label={tip.title} onClose={() => setTip(null)} />
          )}

          <LegendDisclosure label={t("schedule.legend.title")}>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-soft">
              {LEGEND.map((l) => (
                <li key={l.key} className="inline-flex items-center gap-2">
                  <span
                    aria-hidden
                    className={cn("h-3 w-5.5 rounded-[4px]", l.swatch)}
                  />
                  {t(l.key)}
                </li>
              ))}
              <li className="inline-flex items-center gap-2">
                <span
                  aria-hidden
                  className="size-3 rotate-45 bg-brand-accent"
                />
                {t("schedule.legend.key")}
              </li>
            </ul>

            <ul
              aria-label={t("schedule.legend.phases")}
              className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-soft"
            >
              {phaseBands(schedule, {
                national: t("schedule.tl.national"),
                para: t("schedule.tl.para"),
              }).map((b) => (
                <li key={b.id} className="inline-flex items-center gap-2">
                  <span
                    aria-hidden
                    className={cn(
                      "h-3 w-5.5 rounded-[4px]",
                      PHASE_COLOR[b.family].solid,
                    )}
                  />
                  {b.name}
                </li>
              ))}
            </ul>
          </LegendDisclosure>
        </>
      )}
    </section>
  );
};

interface TimelineRowProps {
  row: Row;
  pct: (iso: string) => number;
  point: (iso: string) => number;
  clamp: (v: number) => number;
  onPick: (anchor: HTMLElement, title: string, lines: string[]) => void;
}

const TimelineRow = ({ row, pct, point, clamp, onPick }: TimelineRowProps) => {
  const label = (
    <div
      className={cn(
        "sticky left-0 z-20 flex shrink-0 flex-col justify-center border-r border-border-soft bg-inherit px-3 md:px-4",
        LABEL_COL,
      )}
    >
      <span className="line-clamp-2 text-xs leading-tight font-bold text-ink md:line-clamp-1 md:text-sm">
        {row.label}
      </span>
      {row.kind !== "empty" && (
        <span className="truncate text-xs text-neutral-600">
          {row.sub}
          <span className="sr-only"> · {row.sr}</span>
        </span>
      )}
    </div>
  );

  return (
    <li className="flex h-14 border-t border-border-soft bg-surface even:bg-surface-alt hover:bg-surface-muted">
      {label}
      <div className="relative min-w-0 flex-1">
        {row.kind === "empty" && (
          <span className="absolute top-1/2 left-4 -translate-y-1/2 rounded-lg border border-dashed border-neutral-400 bg-surface px-2.5 py-1.5 text-sm text-ink-soft">
            {row.message}
          </span>
        )}
        {row.kind === "bar" && (
          <>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label={`${row.label}, ${row.sr}`}
              onClick={(event) =>
                onPick(event.currentTarget, row.label, [row.sub, row.sr])
              }
              style={{
                left: `${clamp(pct(row.bar.from))}%`,
                width: `${Math.max(clamp(pct(addDays(row.bar.to, 1))) - clamp(pct(row.bar.from)), 0.8)}%`,
              }}
              className={cn(
                "absolute top-1.5 flex h-11 cursor-pointer items-center overflow-clip rounded-lg px-2.5 text-left text-xs font-bold transition-[filter] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary",
                barClass(row.bar),
                row.bar.tbc && TBC,
              )}
            >
              {/* `overflow-clip` y no `hidden`: así el rótulo puede quedar fijo al desplazar hasta el final de la franja. */}
              <span className="sticky left-[calc(var(--tl-label)+0.625rem)] flex min-w-0 flex-col leading-tight">
                <span className="truncate">{row.bar.text}</span>
                {row.bar.sub && <span className="truncate font-semibold opacity-80">{row.bar.sub}</span>}
              </span>
            </button>
            {row.finals.map((f) => (
              <button
                key={f.date}
                type="button"
                aria-haspopup="dialog"
                aria-label={f.title}
                onClick={(event) =>
                  onPick(event.currentTarget, f.title, [row.label, row.sub])
                }
                // Medalla al centro de su día en cualquier zoom, centrada en alto sobre la barra (DC-325).
                style={{ left: `calc(${(pct(f.date) + pct(addDays(f.date, 1))) / 2}% - 12px)` }}
                className="absolute top-4 z-10 flex size-6 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-brand-primary"
              >
                <Medal type="gold" size={20} label="" />
              </button>
            ))}
          </>
        )}
        {row.kind === "milestone" && (
          <>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label={`${row.label}, ${row.sr}`}
              onClick={(event) =>
                onPick(event.currentTarget, row.label, [row.sub, row.text])
              }
              style={{ left: `calc(${point(row.date)}% - 7px)` }}
              className="absolute top-4.5 flex cursor-pointer items-center gap-2 rounded-md hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
            >
              <span
                aria-hidden
                className="size-3.5 rotate-45 bg-brand-accent"
              />
              <span
                aria-hidden
                className="text-xs font-bold whitespace-nowrap text-ink"
              >
                {row.text}
              </span>
            </button>
          </>
        )}
      </div>
    </li>
  );
};
