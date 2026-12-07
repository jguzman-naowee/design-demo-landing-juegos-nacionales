import { Check, ChevronRight, MapPin } from "lucide-react";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { getLocale, getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { getVenue } from "@/modules/competition/queries";
import type { Session } from "@/modules/competition/types";
import { stagePhoto } from "@/modules/sedes/components/EscenarioCard";
import { VENUES } from "@/modules/sedes/data";
import { sedeHrefOfStage, sedeSlugOfStage } from "@/modules/sedes/stages";
import { SessionStatusPill } from "@/shared/components/competition/SessionStatusPill";
import { calendarLeaf, longDayLabel } from "@/shared/components/competition/buildDayStrip";

/**
 * Cabecera de una ronda: hoja de calendario, nombre y recorrido a la izquierda;
 * el escenario, con foto, a la derecha. En móvil la foto va arriba. `children` va
 * dentro de la misma tarjeta, debajo: el resultado pertenece a la ronda.
 */
export const RoundHeader = async ({
  session,
  rounds,
  statusSlot,
  children,
}: {
  session: Session;
  rounds: Session[];
  /** Estado de la ronda cuando depende de la etapa; sin él, el de `session`. */
  statusSlot?: ReactNode;
  children?: ReactNode;
}) => {
  const t = await getT();
  const locale = await getLocale();
  const leaf = calendarLeaf(locale, session.day);
  const venue = getVenue(session.venueId);
  const city = VENUES.find((v) => v.slug === sedeSlugOfStage(session.venueId))?.name;
  // Etapas, no sesiones: varios partidos de «Grupos» son una sola etapa.
  const stages = [...new Set(rounds.map((r) => r.round))];
  const current = stages.indexOf(session.round);
  // Máximo 2 etapas: la actual y la siguiente, o las dos últimas si ya es la final.
  const shownFrom = Math.max(0, Math.min(current, stages.length - 2));

  return (
    <div className="overflow-hidden rounded-container border border-border-soft bg-surface">
    <header className="flex flex-col md:flex-row-reverse">
      {venue && (
        <Link
          href={sedeHrefOfStage(venue.id)}
          className="group relative block aspect-[5/2] sm:aspect-[16/9] md:aspect-auto md:w-[44%] md:flex-none"
        >
          <Image
            src={stagePhoto(venue)}
            alt=""
            fill
            sizes="(min-width: 768px) 44vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
          />
          <span className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-control bg-surface-dark/85 p-3 text-white md:inset-x-4 md:bottom-4">
            <span className="flex size-10 flex-none items-center justify-center rounded-full bg-brand-primary">
              <MapPin aria-hidden className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-display text-lg font-extrabold">{venue.name}</span>
              <span className="block text-sm text-white/85 sm:truncate">
                {t("stages.locality", { locality: venue.locality })}
                {city ? ` · ${city}` : ""}
              </span>
            </span>
            <span className="hidden items-center gap-1 text-sm font-bold sm:flex">
              {t("event.viewVenue")}
              <ChevronRight aria-hidden className="size-4" />
            </span>
            <ChevronRight aria-hidden className="size-5 flex-none sm:hidden" />
          </span>
        </Link>
      )}

      <div className="flex min-w-0 flex-1 gap-4 p-4 md:gap-7 md:p-7">
        {/* La fecha ya se lee completa al lado: la hoja es apoyo visual. */}
        <div aria-hidden className="flex w-20 flex-none flex-col self-start overflow-hidden rounded-control border border-border-soft text-center md:w-28">
          <span className="bg-brand-primary py-1 text-xs font-extrabold tracking-[0.14em] text-white md:py-1.5 md:text-sm">{leaf.month}</span>
          <span className="pt-2 font-display text-4xl leading-none font-extrabold text-ink md:pt-3 md:text-6xl">{leaf.day}</span>
          <span className="pt-1 pb-2 text-xs font-bold text-ink-soft md:pb-3 md:text-sm">{leaf.weekday}</span>
          <span className="border-t border-border-soft bg-surface-muted py-1 text-xs font-bold text-ink-soft md:py-1.5 md:text-sm">
            {t("competition.day", { day: session.day })}
          </span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="text-xs font-bold tracking-label text-neutral-600 uppercase">{t("event.round")}</p>
              {statusSlot ?? <SessionStatusPill status={session.status} />}
            </div>
            <h2 className="mt-1 font-display text-2xl leading-tight font-extrabold text-ink">{session.round}</h2>
            <p className="mt-1 text-base font-semibold text-ink-soft md:text-lg">
              {longDayLabel(locale, session.day)}
              <span className="sr-only"> · {t("competition.day", { day: session.day })}</span>
            </p>
          </div>

          {stages.length > 1 && (
            <ol aria-label={t("event.rounds")} className="flex flex-wrap items-center gap-x-2 gap-y-2">
              {stages.map((stage, index) => ({ stage, index })).filter(({ index }) => index >= shownFrom && index < shownFrom + 2).map(({ stage, index }) => (
                <li
                  key={stage}
                  aria-current={index === current ? "step" : undefined}
                  className={cn(
                    "flex items-center gap-2 text-sm font-bold",
                    index === current ? "text-ink" : "text-neutral-600",
                  )}
                >
                  {index > shownFrom && (
                    <span aria-hidden className={cn("h-0.5 w-6 md:w-8", index <= current ? "bg-brand-primary" : "bg-border")} />
                  )}
                  {index < current ? (
                    <span className="flex size-6 items-center justify-center rounded-full bg-brand-primary-100 text-brand-primary-dark">
                      <Check aria-hidden className="size-3.5" strokeWidth={3} />
                    </span>
                  ) : (
                    <span
                      className={cn(
                        "size-6 rounded-full",
                        index === current ? "bg-brand-primary ring-4 ring-brand-primary-100" : "border-2 border-border-field",
                      )}
                    />
                  )}
                  {stage}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </header>
    {children}
    </div>
  );
};
