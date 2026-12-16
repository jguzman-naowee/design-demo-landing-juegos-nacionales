import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { Container } from "@/components/UX-UI/Container";
import { SportPictogram } from "@/components/UX-UI/SportIcon/SportPictogram";
import { TABLE_HEAD_CELL } from "@/components/UX-UI/table";
import { getLocale, getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { ScrollRegion } from "@/shared/components/competition/ScrollRegion";
import { DateTbcInfo } from "@/shared/components/DateTbcInfo";
import { EmptyState } from "@/shared/components/EmptyState";
import { buildProgram, MILESTONES } from "../program";

const formatDate = (locale: string, date: string) =>
  new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  })
    .format(new Date(`${date}T00:00:00Z`))
    .replace(".", "");

const LINK = "hover:text-brand-primary hover:underline";

/** Lista separada por comas; cada elemento con perfil va enlazado. */
const linkList = (items: { key: string; name: string; href?: string }[]): ReactNode =>
  items.map((it, i) => (
    <Fragment key={it.key}>
      {i > 0 && ", "}
      {it.href ? <Link href={it.href} className={LINK}>{it.name}</Link> : it.name}
    </Fragment>
  ));

/** Programa deportivo: hitos de apertura y cierre, y una fila por deporte. Deporte, escenario y sede llevan a su perfil. */
export const ProgramSection = async () => {
  const t = await getT();
  const locale = await getLocale();
  const rows = buildProgram();
  const pending = t("stages.pending");

  return (
    <section aria-labelledby="program-title" className="py-12 md:py-16">
      <Container className="flex flex-col gap-8">
        <h2
          id="program-title"
          className="text-2xl font-bold text-ink md:text-3xl"
        >
          {t("program.title")}
        </h2>

        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {MILESTONES.map((m) => (
            <div
              key={m.id}
              className="flex flex-col gap-1 rounded-container bg-surface-muted px-5 py-4"
            >
              <dt className="text-xs font-bold tracking-label text-neutral-600 uppercase">
                {t(`program.${m.id}`)}
              </dt>
              {m.date && m.sample ? (
                <>
                  {/* `data-etapa-solo` pasa a `display: contents`: el flex va en un `span` interior. */}
                  <dd data-etapa-solo="sin-contenido" className="text-xl font-bold text-ink-muted">
                    <span className="flex items-center gap-1">
                      {pending}
                      <DateTbcInfo kind="games" className="-my-2" />
                    </span>
                  </dd>
                  <dd data-etapa-solo="antes" className="text-xl font-bold text-ink">
                    <span className="flex items-center gap-1">
                      {formatDate(locale, m.date)}
                      <DateTbcInfo kind="games" className="-my-2" />
                    </span>
                  </dd>
                  <dd data-etapa-solo="en-juego despues" className="text-xl font-bold text-ink">{formatDate(locale, m.date)}</dd>
                </>
              ) : (
                <dd className={cn("text-xl font-bold", m.date ? "text-ink" : "text-ink-muted")}>
                  {m.date ? formatDate(locale, m.date) : pending}
                </dd>
              )}
            </div>
          ))}
        </dl>

        {rows.length === 0 ? (
          <EmptyState message={t("program.empty")} />
        ) : (
          <>
            {/* Debajo de `md`, lista compacta: deporte y modalidades a la vista, el resto en el desplegable. */}
            <ul className="flex list-none flex-col overflow-hidden rounded-container border border-border-soft bg-surface md:hidden">
              {rows.map((row) => (
                <li
                  key={row.sportId}
                  className="border-t border-border-soft first:border-t-0"
                >
                  <details className="group">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-2.5 [&::-webkit-details-marker]:hidden">
                      <SportPictogram
                        sportId={row.sportId}
                        name={row.name}
                        className="size-8 flex-none text-ink-soft"
                      />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <Link href={`/deportes/${row.sportId}`} className={cn("text-sm font-bold text-ink", LINK)}>
                          {row.name}
                        </Link>
                        <span className="text-xs text-ink-soft">
                          {row.modalities.join(", ")}
                        </span>
                      </span>
                      <ChevronDown
                        aria-hidden
                        className="size-5 flex-none text-ink-muted transition-transform group-open:rotate-180"
                      />
                    </summary>
                    <dl className="flex flex-col gap-2.5 bg-surface-muted px-4 py-3 text-sm">
                      <div>
                        <dt className="text-xs font-bold tracking-label text-neutral-600 uppercase">
                          {t("program.col.days")}
                        </dt>
                        <dd className="mt-1 flex flex-wrap gap-1.5">
                          {row.dates.map((d) => (
                            <span
                              key={d}
                              className="rounded-full border border-border-soft bg-surface px-2.5 py-0.5 text-xs font-bold whitespace-nowrap text-ink"
                            >
                              {formatDate(locale, d)}
                            </span>
                          ))}
                        </dd>
                      </div>
                      {(
                        [
                          [
                            "congresillo",
                            row.congresillo
                              ? `${formatDate(locale, row.congresillo.date)}${row.congresillo.time ? ` · ${row.congresillo.time}` : ""}`
                              : "",
                          ],
                          ["venue", row.venues.length ? linkList(row.venues.map((v) => ({ key: v.id, name: v.name, href: v.href }))) : ""],
                          ["sede", row.sedes.length ? linkList(row.sedes.map((s) => ({ key: s.slug, name: s.name, href: `/sedes/${s.slug}` }))) : ""],
                        ] as const
                      ).map(([col, value]) => (
                        <div key={col}>
                          <dt className="text-xs font-bold tracking-label text-neutral-600 uppercase">
                            {t(`program.col.${col}`)}
                          </dt>
                          <dd
                            className={cn("mt-0.5", !value && "text-ink-muted")}
                          >
                            {value || pending}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </details>
                </li>
              ))}
            </ul>

            <ScrollRegion
              label={t("program.title")}
              className="hidden w-full rounded-container border border-border-soft bg-surface md:block"
            >
              <table className="w-full min-w-[52rem] border-collapse text-left text-sm text-ink">
                <caption className="sr-only">{t("program.title")}</caption>
                <thead>
                  <tr>
                    {(
                      [
                        "sport",
                        "modalities",
                        "days",
                        "congresillo",
                        "venue",
                        "sede",
                      ] as const
                    ).map((col) => (
                      <th
                        key={col}
                        scope="col"
                        className={cn(
                          TABLE_HEAD_CELL,
                          "px-4 whitespace-nowrap",
                        )}
                      >
                        {t(`program.col.${col}`)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr
                      key={row.sportId}
                      className="align-middle even:bg-surface-muted"
                    >
                      <th scope="row" className="px-4 py-3.5 font-bold">
                        <span className="flex items-center gap-3">
                          <SportPictogram
                            sportId={row.sportId}
                            name={row.name}
                            className="size-8 flex-none text-ink-soft"
                          />
                          <Link href={`/deportes/${row.sportId}`} className={LINK}>{row.name}</Link>
                        </span>
                      </th>
                      <td className="px-4 py-3.5 text-ink-soft">
                        {row.modalities.join(", ")}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="flex flex-wrap gap-1.5">
                          {row.dates.map((d) => (
                            <span
                              key={d}
                              className="rounded-full border border-border-soft bg-surface px-2.5 py-0.5 text-xs font-bold whitespace-nowrap text-ink"
                            >
                              {formatDate(locale, d)}
                            </span>
                          ))}
                        </span>
                      </td>
                      <td
                        className={cn(
                          "px-4 py-3.5",
                          !row.congresillo && "text-ink-muted",
                        )}
                      >
                        {row.congresillo
                          ? `${formatDate(locale, row.congresillo.date)}${row.congresillo.time ? ` · ${row.congresillo.time}` : ""}`
                          : pending}
                      </td>
                      <td
                        className={cn(
                          "px-4 py-3.5",
                          !row.venues.length && "text-ink-muted",
                        )}
                      >
                        {row.venues.length ? linkList(row.venues.map((v) => ({ key: v.id, name: v.name, href: v.href }))) : pending}
                      </td>
                      <td
                        className={cn(
                          "px-4 py-3.5",
                          !row.sedes.length && "text-ink-muted",
                        )}
                      >
                        {row.sedes.length ? linkList(row.sedes.map((s) => ({ key: s.slug, name: s.name, href: `/sedes/${s.slug}` }))) : pending}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollRegion>
          </>
        )}
      </Container>
    </section>
  );
};
