import { CalendarDays, FileText } from "lucide-react";
import Link from "next/link";
import { getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { publicPath } from "@/lib/publicPath";
import type { SportEntry } from "../sportsCatalog";

const ACTION =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-bold transition-colors";

/**
 * Acciones de un deporte: manual (PDF) y programación. El nombre accesible se
 * arma con el texto visible y un trozo `sr-only`, para que la etiqueta contenga lo que se lee.
 */
export const SportLinks = async ({
  entry,
  className,
  schedule = true,
  scheduleIcon = false,
  manualIcon = false,
}: {
  entry: SportEntry;
  className?: string;
  /** `false` cuando la programación va como icono aparte (tarjeta de deporte). */
  schedule?: boolean;
  /** Programación como botón de icono, en la misma fila que el manual. */
  scheduleIcon?: boolean;
  /** Manual con etiqueta corta («Manual»); el resto del nombre queda para lectores de pantalla. */
  manualIcon?: boolean;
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
          className={cn(ACTION, "relative z-10 border-border-field text-ink-soft hover:border-brand-primary hover:text-brand-primary")}
        >
          <FileText aria-hidden className="size-4 shrink-0" />
          {manualIcon ? (
            // Etiqueta corta a la vista; el resto, solo para lectores de pantalla.
            <span>
              {t("sportsHub.manual")}
              <span className="sr-only">
                {of}, {t("sportsHub.newTab")}
              </span>
            </span>
          ) : (
            <span>
              {t("sportsHub.manual")}
              {of}<span className="sr-only">, {t("sportsHub.newTab")}</span>
            </span>
          )}
        </a>
      ) : (
        <span className="inline-flex min-h-11 items-center px-1 text-xs text-neutral-600">
          {t(entry.manual ? "comingSoon.label" : "sportsHub.noManual")}
        </span>
      )}

      {entry.amendment && (
        <a
          href={publicPath(entry.amendment.url)}
          target="_blank"
          rel="noreferrer"
          className={cn(ACTION, "relative z-10 border-border-field text-ink-soft hover:border-brand-primary hover:text-brand-primary")}
        >
          <FileText aria-hidden className="size-4 shrink-0" />
          <span>
            {t("sportsHub.amendments")}
            {of}<span className="sr-only">, {t("sportsHub.newTab")}</span>
          </span>
        </a>
      )}

      {scheduleIcon && entry.scheduleId && (
        <Link
          href={`/deportes/${entry.scheduleId}#calendario`}
          aria-label={`${t("sportsHub.schedule")} ${t("sportsHub.ofSport", { sport: entry.name })}`}
          title={t("sportsHub.schedule")}
          className="relative z-10 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-brand-primary bg-brand-primary px-3.5 text-sm font-bold text-white transition-colors hover:border-brand-primary-dark hover:bg-brand-primary-dark"
        >
          <CalendarDays aria-hidden className="size-4" />
          {t("sportsHub.calendar")}
        </Link>
      )}

      {schedule && !entry.scheduleId && (
        <span className="inline-flex min-h-11 items-center px-1 text-xs text-neutral-600">{t("sportsHub.noSchedule")}</span>
      )}

      {schedule && entry.scheduleId && (
        <Link
          href={`/deportes/${entry.scheduleId}#calendario`}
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
