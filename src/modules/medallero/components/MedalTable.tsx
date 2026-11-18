"use client";

import { ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SearchBox } from "@/components/UX-UI/SearchBox";
import { routeHref } from "@/config/routes";
import { useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import { DelegationFlag } from "@/modules/competition/components/DelegationFlag";
import type { MedalType } from "@/modules/competition/types";
import { EmptyState } from "@/shared/components/EmptyState";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { CountUp } from "./CountUp";
import { MedalIcon } from "./MedalIcon";

export interface MedalRow {
  rank: number;
  slug: string;
  name: string;
  initials: string;
  gold: number;
  silver: number;
  bronze: number;
  total: number;
  /** Sus medallas por deporte y prueba: lo que se ve al expandir la fila. */
  sports: MedalSport[];
}

export interface MedalSport {
  id: string;
  name: string;
  /** Ruta del pictograma, ya resuelta en el servidor. */
  pictogram?: string;
  gold: number;
  silver: number;
  bronze: number;
  events: {
    id: string;
    name: string;
    /** «Femenino», «Juvenil»… */
    tags: string[];
    gold: number;
    silver: number;
    bronze: number;
  }[];
}

interface MedalTableProps {
  /** Medallero ya calculado: solo las delegaciones con medallas. */
  rows: MedalRow[];
}

/** Sin tildes y en minúsculas; mismo criterio que el resto de buscadores. */
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/**
 * Posición de cada fila visible en una sola secuencia —delegación, deportes y
 * pruebas—, para que la cebra alterne de corrido por toda la tabla.
 */
const stripeLayout = (
  rows: MedalRow[],
  open: Set<string>,
  openSports: Set<string>,
) => {
  let next = 0;
  return rows.map((row) => {
    const rowLine = next++;
    const sportLines: number[] = [];
    if (open.has(row.slug)) {
      for (const item of row.sports) {
        sportLines.push(next);
        next += 1;
        if (openSports.has(`${row.slug}|${item.id}`)) {
          next += item.events.length;
        }
      }
    }
    return { rowLine, sportLines };
  });
};

const METALS: MedalType[] = ["gold", "silver", "bronze"];

/**
 * Resumen total de medallas y tabla por delegación, filtrable por deporte. Cada
 * fila se expande para ver las medallas de la delegación por deporte; «Expandir
 * todo» abre o cierra todas.
 *
 * Las tablas llegan calculadas del servidor para no meter en el navegador el
 * modelo entero de la final. El deporte vive en la URL (`?deporte=`), como en el
 * resto de filtros del sitio.
 *
 * Siempre están las 33 delegaciones: antes de la primera medalla la tabla
 * existe, con ceros y una nota, y nunca con cifras inventadas.
 */
export const MedalTable = ({ rows: all }: MedalTableProps) => {
  const t = useT();
  const { get, set } = useUrlFilters();
  const [open, setOpen] = useState<Set<string>>(new Set());
  /** Deportes abiertos, como `delegación|deporte`. */
  const [openSports, setOpenSports] = useState<Set<string>>(new Set());

  const search = get("q").trim();
  const rows = search
    ? all.filter((row) => normalize(row.name).includes(normalize(search)))
    : all;
  const labels = {
    gold: t("medals.type.gold"),
    silver: t("medals.type.silver"),
    bronze: t("medals.type.bronze"),
  };

  const totals = all.reduce(
    (sum, row) => ({
      gold: sum.gold + row.gold,
      silver: sum.silver + row.silver,
      bronze: sum.bronze + row.bronze,
      total: sum.total + row.total,
    }),
    { gold: 0, silver: 0, bronze: 0, total: 0 },
  );

  const allOpen = rows.length > 0 && open.size === rows.length;
  const toggleAll = () => {
    setOpen(allOpen ? new Set() : new Set(rows.map((row) => row.slug)));
    setOpenSports(
      allOpen
        ? new Set()
        : new Set(
            rows.flatMap((row) =>
              row.sports.map((item) => `${row.slug}|${item.id}`),
            ),
          ),
    );
  };
  const toggleSport = (key: string) =>
    setOpenSports((current) => {
      const next = new Set(current);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  const toggle = (slug: string) =>
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(slug)) next.add(slug);
      return next;
    });

  const layout = stripeLayout(rows, open, openSports);

  const table = useRef<HTMLTableElement>(null);
  useEffect(() => {
    // En Chrome el `sticky` de un <tr> se acota a la tabla, no a su <tbody>: se
    // calcula dónde acaba su bloque para que la fila salga empujada con él.
    const node = table.current;
    if (!node || open.size === 0) return;
    const update = () => {
      for (const body of node.querySelectorAll<HTMLTableSectionElement>(
        "tbody[data-open]",
      )) {
        const row = body.rows[0];
        const end = body.getBoundingClientRect().bottom - row.offsetHeight;
        row.style.setProperty("--release", `${end}px`);
      }
    };
    update();
    const resize = new ResizeObserver(update);
    resize.observe(node);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [open, openSports]);

  return (
    <>
      <h2 className="mt-10 font-display text-title-lg font-bold text-neutral-900">
        {t("medals.summary")}
      </h2>

      {/* Totales como tarjetas: cada metal con su medalla y su cifra grande, y el
          total de todas, en verde, como cierre. */}
      <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {METALS.map((type) => (
          <div
            key={type}
            className="flex items-center gap-4 rounded-container border border-border-soft bg-surface p-4 sm:p-5"
          >
            <MedalIcon type={type} size={56} />
            <div>
              <dt className="text-xs font-semibold tracking-label text-neutral-600 uppercase">
                {labels[type]}
              </dt>
              <dd className="font-display text-4xl leading-10 font-bold text-neutral-900 tabular-nums">
                <CountUp value={totals[type]} delay={1400} />
              </dd>
            </div>
          </div>
        ))}
        <div className="flex items-center gap-4 rounded-container bg-surface-muted p-4 sm:p-5">
          <div>
            <dt className="text-xs font-semibold tracking-label text-neutral-600 uppercase">
              {t("medals.col.total")}
            </dt>
            <dd className="font-display text-4xl leading-10 font-bold text-neutral-900 tabular-nums">
              <CountUp value={totals.total} delay={1400} />
            </dd>
          </div>
        </div>
      </dl>

      {/* El buscador ocupa todo el ancho que deja «Expandir todo». */}
      <div className="mt-5 flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <SearchBox
            size="md"
            label={t("medals.search")}
            placeholder={t("medals.search")}
            defaultValue={get("q")}
            onSearch={(value) => set({ q: value })}
            className="w-full"
          />
        </div>
        {rows.length > 0 && (
          <button
            type="button"
            onClick={toggleAll}
            className="h-11 flex-none rounded-full border border-border bg-surface px-5 text-sm font-semibold text-neutral-900 transition-colors hover:border-green-500 hover:text-green-500"
          >
            {allOpen ? t("medals.collapseAll") : t("medals.expandAll")}
          </button>
        )}
      </div>

      {rows.length === 0 ? (
        <EmptyState
          className="mt-6"
          message={search ? t("state.emptyFiltered") : t("medals.noneYet")}
        />
      ) : (
        <div className="mt-6 overflow-clip rounded-container border border-border-soft bg-surface">
          {/* `overflow-clip` y no `auto`: un contenedor con scroll propio se queda
              con el `sticky` y el encabezado dejaría de fijarse al bajar. */}
          <table ref={table} className="w-full border-collapse text-left">
            <caption className="sr-only">{t("medals.table")}</caption>
            <thead className="text-xs tracking-label text-neutral-600 uppercase [&_th]:sticky [&_th]:top-header [&_th]:z-30 [&_th]:h-12 [&_th]:border-b [&_th]:border-border-soft [&_th]:bg-surface">
              <tr>
                <th
                  scope="col"
                  className="w-10 px-1.5 py-3.5 font-semibold md:w-16 md:px-5"
                >
                  #
                </th>
                <th scope="col" className="px-1.5 py-3.5 font-semibold md:px-2">
                  {t("medals.col.delegation")}
                </th>
                {METALS.map((type) => (
                  <th
                    key={type}
                    scope="col"
                    className="px-1 py-3.5 text-center font-semibold md:px-2"
                  >
                    {/* En móvil la columna es solo la medalla: el nombre queda para lectores. */}
                    <span className="inline-flex items-center justify-center gap-2">
                      <MedalIcon type={type} size={18} />
                      <span className="sr-only md:not-sr-only">
                        {labels[type]}
                      </span>
                    </span>
                  </th>
                ))}
                <th
                  scope="col"
                  className="px-1 py-3.5 text-center font-semibold md:px-2"
                >
                  <span className="inline-flex items-center justify-center gap-2">
                    <span aria-hidden className="hidden -space-x-2 md:flex">
                      {METALS.map((type) => (
                        <MedalIcon key={type} type={type} size={16} />
                      ))}
                    </span>
                    {t("medals.col.total")}
                  </span>
                </th>
                <th scope="col" className="w-10 px-0.5 py-3.5 md:w-14 md:px-4">
                  <span className="sr-only">{t("medals.bySport")}</span>
                </th>
              </tr>
            </thead>
            {rows.map((row, rowIndex) => {
              const expanded = open.has(row.slug);
              const { rowLine, sportLines } = layout[rowIndex];
              const stuck = expanded
                ? "sticky top-[min(calc(var(--spacing-header)+3rem),var(--release,9999px))] z-20 bg-surface-muted [&>*]:bg-surface-muted"
                : "";
              return (
                // Un `tbody` por delegación: el `sticky` de su fila se acota a su
                // propio bloque y suelta al terminar sus deportes.
                <tbody
                  key={row.slug}
                  data-open={expanded || undefined}
                  className={cn(
                    "border-t border-border-soft",
                    // Con la delegación abierta, una barra verde recorre todo su
                    // bloque por el lado izquierdo. Es un borde (no una sombra) para
                    // que las líneas entre filas no la corten: se ve dónde empieza y dónde
                    // termina, y qué deportes son suyos.
                    expanded &&
                      "[&>tr>:first-child]:border-l-4 [&>tr>:first-child]:border-l-green-500",
                  )}
                >
                  <tr
                    className={cn(
                      "text-sm text-neutral-900 md:text-base",
                      stuck ||
                        (rowLine % 2 === 1 ? "bg-surface-muted" : "bg-surface"),
                    )}
                  >
                    <th scope="row" className="px-1.5 py-3 text-left md:px-5">
                      <span className="flex size-7 items-center md:size-8 justify-center rounded-full bg-surface text-sm font-semibold tabular-nums">
                        {row.rank}
                      </span>
                    </th>
                    <td className="px-1.5 py-3 [overflow-wrap:anywhere] hyphens-auto md:px-2">
                      <Link
                        href={`${routeHref("athletes")}?delegacion=${row.slug}`}
                        aria-label={t("athletes.ofDelegation", {
                          name: row.name,
                        })}
                        className="relative after:absolute after:inset-x-0 after:-inset-y-3.5 after:content-[''] inline-flex flex-col items-start gap-1 font-medium hover:underline md:flex-row md:items-center md:gap-3"
                      >
                        <DelegationFlag
                          delegation={row}
                          className="w-6 md:w-8"
                        />
                        {row.name}
                      </Link>
                    </td>
                    <Counts item={row} delay={1600} />
                    <td className="px-0.5 py-3 text-right md:px-4">
                      <ToggleButton
                        expanded={expanded}
                        label={t("medals.expandRow", { name: row.name })}
                        controls={`medals-${row.slug}`}
                        onClick={() => toggle(row.slug)}
                      />
                    </td>
                  </tr>

                  {expanded &&
                    (row.sports.length === 0 ? (
                      <tr id={`medals-${row.slug}`} className="animate-fade-up">
                        <td />
                        <td
                          colSpan={6}
                          className="px-2 py-4 text-sm text-neutral-600"
                        >
                          {t("medals.noBreakdown")}
                        </td>
                      </tr>
                    ) : (
                      row.sports.map((item, index) => {
                        const key = `${row.slug}|${item.id}`;
                        const sportOpen = openSports.has(key);
                        return (
                          <SportRows
                            key={key}
                            id={index === 0 ? `medals-${row.slug}` : undefined}
                            item={item}
                            line={sportLines[index]}
                            index={index}
                            open={sportOpen}
                            onToggle={() => toggleSport(key)}
                            label={t("medals.expandRow", { name: item.name })}
                          />
                        );
                      })
                    ))}
                </tbody>
              );
            })}
          </table>
        </div>
      )}
    </>
  );
};

const Counts = ({
  item,
  delay,
  muted,
}: {
  item: { gold: number; silver: number; bronze: number };
  delay?: number;
  muted?: boolean;
}) => {
  const total = item.gold + item.silver + item.bronze;
  const cell = (value: number, bold?: boolean) => (
    <td
      className={cn(
        "px-1 py-3 text-center tabular-nums md:px-2",
        bold && "font-bold",
        muted && value === 0 && "text-neutral-400",
      )}
    >
      {delay === undefined ? value : <CountUp value={value} delay={delay} />}
    </td>
  );
  return (
    <>
      {cell(item.gold)}
      {cell(item.silver)}
      {cell(item.bronze)}
      {cell(total, true)}
    </>
  );
};

const ToggleButton = ({
  expanded,
  label,
  controls,
  onClick,
}: {
  expanded: boolean;
  label: string;
  controls?: string;
  onClick: () => void;
}) => (
  <button
    type="button"
    aria-expanded={expanded}
    aria-controls={controls}
    aria-label={label}
    onClick={onClick}
    className="flex size-9 items-center justify-center rounded-full text-neutral-900 transition-colors hover:bg-surface-muted"
  >
    <ChevronDown
      aria-hidden
      className={cn(
        "size-5 transition-transform duration-200 motion-reduce:transition-none",
        expanded && "rotate-180",
      )}
    />
  </button>
);

/** Una fila de deporte de la delegación y, si se abre, sus pruebas. */
const SportRows = ({
  id,
  item,
  line,
  index,
  open,
  onToggle,
  label,
}: {
  id?: string;
  item: MedalSport;
  /** Posición de su fila en la secuencia visible, para la cebra. */
  line: number;
  index: number;
  open: boolean;
  onToggle: () => void;
  label: string;
}) => (
  <>
    <tr
      id={id}
      className={cn(
        "animate-fade-up border-t border-border-soft/70 text-sm text-neutral-900 md:text-base",
        line % 2 === 1 ? "bg-surface-muted" : "bg-surface",
      )}
      style={{ animationDelay: `${index * 40}ms` }}
    >
      <td />
      <td className="px-1.5 py-3 [overflow-wrap:anywhere] hyphens-auto md:px-2">
        <span className="flex items-center gap-2 font-medium md:gap-3 md:pl-6">
          {item.pictogram && (
            <Image
              src={item.pictogram}
              alt=""
              width={48}
              height={48}
              className="size-6 flex-none object-contain md:size-7"
            />
          )}
          {item.name}
        </span>
      </td>
      <Counts item={item} />
      <td className="px-0.5 py-3 text-right md:px-4">
        <ToggleButton expanded={open} label={label} onClick={onToggle} />
      </td>
    </tr>

    {open &&
      item.events.map((event, eventIndex) => (
        <tr
          key={event.id}
          className={cn(
            "animate-fade-up text-sm text-neutral-900",
            (line + 1 + eventIndex) % 2 === 1
              ? "bg-surface-muted"
              : "bg-surface",
          )}
          style={{ animationDelay: `${eventIndex * 30}ms` }}
        >
          <td />
          <td className="px-1.5 py-3 [overflow-wrap:anywhere] hyphens-auto md:px-2">
            <div className="pl-2 md:pl-14">
              <p className="font-medium tracking-label uppercase">
                {event.name}
              </p>
              <p className="mt-1.5 flex flex-wrap gap-1.5">
                {event.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-border-soft bg-surface px-2.5 py-0.5 text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </p>
            </div>
          </td>
          <Counts item={event} muted />
          <td />
        </tr>
      ))}
  </>
);
