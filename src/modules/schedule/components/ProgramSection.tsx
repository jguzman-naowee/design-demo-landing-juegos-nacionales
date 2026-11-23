import { Container } from "@/components/UX-UI/Container";
import { getLocale, getT } from "@/i18n/server";
import { EmptyState } from "@/shared/components/EmptyState";
import { buildProgram, MILESTONES } from "../program";

const formatDate = (locale: string, date: string) =>
  new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" })
    .format(new Date(`${date}T00:00:00Z`))
    .replace(".", "");

/** Programa deportivo: hitos de apertura y cierre, y una fila por deporte. */
export const ProgramSection = async () => {
  const t = await getT();
  const locale = await getLocale();
  const rows = buildProgram();
  const pending = t("stages.pending");

  return (
    <section aria-labelledby="program-title" className="py-12 md:py-16">
      <Container className="flex flex-col gap-8">
        <h2 id="program-title" className="text-2xl font-bold text-brand-primary md:text-3xl">
          {t("program.title")}
        </h2>

        <dl className="grid gap-3 sm:grid-cols-2">
          {MILESTONES.map((m) => (
            <div key={m.id} className="rounded-container border border-border-soft bg-surface px-4 py-3">
              <dt className="text-sm font-semibold text-ink-muted">{t(`program.${m.id}`)}</dt>
              <dd className="text-lg font-bold text-ink">{m.date ? formatDate(locale, m.date) : pending}</dd>
            </div>
          ))}
        </dl>

        {rows.length === 0 ? (
          <EmptyState message={t("program.empty")} />
        ) : (
          <div
            role="region"
            aria-label={t("program.title")}
            tabIndex={0}
            className="w-full overflow-x-auto rounded-container border border-border-soft bg-surface"
          >
            <table className="w-full min-w-[52rem] border-collapse text-left text-sm text-ink">
              <caption className="sr-only">{t("program.title")}</caption>
              <thead>
                <tr className="border-b border-border-soft">
                  {(["sport", "modalities", "days", "congresillo", "venue", "sede"] as const).map((col) => (
                    <th key={col} scope="col" className="px-3 py-3 font-bold">
                      {t(`program.col.${col}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.sportId} className="border-b border-border-soft align-top last:border-b-0">
                    <th scope="row" className="px-3 py-3 font-bold">{row.name}</th>
                    <td className="px-3 py-3">{row.modalities.join(", ")}</td>
                    <td className="px-3 py-3">{row.dates.map((d) => formatDate(locale, d)).join(", ")}</td>
                    <td className="px-3 py-3">
                      {row.congresillo
                        ? `${formatDate(locale, row.congresillo.date)}${row.congresillo.time ? ` · ${row.congresillo.time}` : ""}`
                        : pending}
                    </td>
                    <td className="px-3 py-3">{row.venues.join(", ") || pending}</td>
                    <td className="px-3 py-3">{row.sedes.join(", ") || pending}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Container>
    </section>
  );
};
