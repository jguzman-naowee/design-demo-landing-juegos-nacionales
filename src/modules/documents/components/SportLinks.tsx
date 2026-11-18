import { CalendarDays, FileText } from "lucide-react";
import Link from "next/link";
import { getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { publicPath } from "@/lib/publicPath";
import type { SportEntry } from "../sportsCatalog";

const ACTION =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-bold transition-colors";

/**
 * Acciones de un deporte: manual (PDF) y programación. El nombre accesible se
 * arma con el texto visible y un trozo `sr-only`, para que la etiqueta contenga lo que se lee.
 */
export const SportLinks = async ({
  entry,
  className,
  schedule = true,
}: {
  entry: SportEntry;
  className?: string;
  /** `false` cuando la programación va como icono aparte (tarjeta de deporte). */
  schedule?: boolean;
}) => {
  const t = await getT();
  const of = <span className="sr-only"> {t("sportsHub.ofSport", { sport: entry.name })}</span>;

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {entry.manual && !entry.manual.pending ? (
        <a
          href={publicPath(entry.manual.url)}
          target="_blank"
          rel="noreferrer"
          className={cn(ACTION, "border-border-field text-ink-soft hover:border-brand-primary hover:text-brand-primary")}
        >
          <FileText aria-hidden className="size-4 shrink-0" />
          <span>
            {t("sportsHub.manual")}
            {of} {t("sportsHub.pdf")}<span className="sr-only">, {t("sportsHub.newTab")}</span>
          </span>
        </a>
      ) : (
        <span className="inline-flex min-h-10 items-center px-1 text-xs text-neutral-600">
          {t(entry.manual ? "comingSoon.label" : "sportsHub.noManual")}
        </span>
      )}

      {entry.amendment && (
        <a
          href={publicPath(entry.amendment.url)}
          target="_blank"
          rel="noreferrer"
          className={cn(ACTION, "border-border-field text-ink-soft hover:border-brand-primary hover:text-brand-primary")}
        >
          <FileText aria-hidden className="size-4 shrink-0" />
          <span>
            {t("sportsHub.amendments")}
            {of} {t("sportsHub.pdf")}<span className="sr-only">, {t("sportsHub.newTab")}</span>
          </span>
        </a>
      )}

      {schedule && !entry.scheduleId && (
        <span className="inline-flex min-h-10 items-center px-1 text-xs text-neutral-600">{t("sportsHub.noSchedule")}</span>
      )}

      {schedule && entry.scheduleId && (
        <Link
          href={`/calendario/${entry.scheduleId}`}
          className={cn(ACTION, "border-brand-primary bg-brand-primary text-white hover:border-brand-primary-dark hover:bg-brand-primary-dark")}
        >
          <CalendarDays aria-hidden className="size-4 shrink-0" />
          <span>
            {t("sportsHub.schedule")}
            {of}
          </span>
        </Link>
      )}
    </div>
  );
};
