import type { ReactNode } from "react";
import { Container } from "@/components/UX-UI/Container";
import { getT } from "@/i18n/server";
import { DayStripCard, type DayStripItem } from "./DayStrip";

interface CompetitionLayoutProps {
  /** Título de la página (y lo que lo acompañe). */
  header: ReactNode;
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
export const CompetitionLayout = async ({ header, days, filters, children }: CompetitionLayoutProps) => {
  const t = await getT();
  return (
    <div data-day-strip className="pb-20">
      <Container className="pt-12 pb-6 md:pt-16 md:pb-8">{header}</Container>
      <DayStripCard
        items={days}
        label={t("competition.days")}
        stickyLabel={t("competition.daysSticky")}
        prevLabel={t("competition.prevDays")}
        nextLabel={t("competition.nextDays")}
      />
      <Container className="mt-6 grid items-start gap-6 md:mt-8 lg:grid-cols-[var(--spacing-filters)_minmax(0,1fr)] lg:gap-8">
        <aside className="lg:sticky-below-strip lg:flex lg:flex-col">{filters}</aside>
        <div className="min-w-0">{children}</div>
      </Container>
    </div>
  );
};
