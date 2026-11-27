"use client";

import { type ReactNode, Suspense } from "react";
import { Container } from "@/components/UX-UI/Container";
import { useT } from "@/i18n/LocaleProvider";
import { DayStripCard, type DayStripItem } from "./DayStrip";

interface CompetitionLayoutProps {
  /** Encabezado a sangre (`PageHero`); reemplaza a `header`. */
  hero?: ReactNode;
  /** Título de la página (y lo que lo acompañe). */
  header?: ReactNode;
  /** Rótulo de la sección sobre la tira de días, cuando la página trae más cosas arriba. */
  title?: string;
  days: DayStripItem[];
  /** Lateral de filtros (`CompetitionFilters`). */
  filters: ReactNode;
  /** Encabezado del día y la lista (`ExpandableList`). */
  children: ReactNode;
}

/**
 * Organización de Ciclo Olímpico: título, tarjeta de días y, debajo, filtros a
 * la izquierda y el día a la derecha. Tira y grilla comparten padre para que lo
 * sticky dure todo el alto de la lista.
 */
export const CompetitionLayout = ({ hero, header, title, days, filters, children }: CompetitionLayoutProps) => {
  const t = useT();
  return (
    <div data-day-strip className="pb-20">
      {hero && <div className="mb-6 md:mb-8">{hero}</div>}
      {header && <Container className={hero ? "pb-2" : "pt-12 pb-6 md:pt-16 md:pb-8"}>{header}</Container>}
      {title && (
        <Container>
          <h2 className="pb-3 text-2xl font-extrabold text-ink">{title}</h2>
        </Container>
      )}
      <DayStripCard
        items={days}
        label={t("competition.days")}
        stickyLabel={t("competition.daysSticky")}
        prevLabel={t("competition.prevDays")}
        nextLabel={t("competition.nextDays")}
      />
      <Container className="mt-6 grid items-start gap-6 md:mt-8 lg:grid-cols-[var(--spacing-filters)_minmax(0,1fr)] lg:gap-8">
        <aside className="lg:sticky-below-strip lg:flex lg:flex-col"><Suspense fallback={null}>{filters}</Suspense></aside>
        <div className="min-w-0">{children}</div>
      </Container>
    </div>
  );
};

/** Lo que se ve mientras la copia estática lee la URL: el encabezado y el alto de la lista, sin saltos. */
export const CompetitionLayoutFallback = ({ hero, header }: Pick<CompetitionLayoutProps, "hero" | "header">) => (
  <div className="pb-20">
    {hero && <div className="mb-6 md:mb-8">{hero}</div>}
    {header && <Container className={hero ? "pb-2" : "pt-12 pb-6 md:pt-16 md:pb-8"}>{header}</Container>}
    <div className="min-h-screen" />
  </div>
);
