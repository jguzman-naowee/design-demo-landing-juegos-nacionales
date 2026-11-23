import { Suspense } from "react";
import { Container } from "@/components/UX-UI/Container";
import { ProgramSection } from "../components/ProgramSection";
import { InscriptionCalendar } from "../components/InscriptionCalendar";
import { ScheduleFilters } from "../components/ScheduleFilters";
import { SCHEDULE_CATEGORIES, SCHEDULE_SPORTS } from "../data";
import { INSCRIPTION_STAGES } from "../inscriptionCalendar";
import { crumb } from "@/config/routes";
import { getT } from "@/i18n/server";
import { PageHero } from "@/shared/components/PageHero";

/**
 * Programa deportivo: el calendario de cierres de inscripción.
 *
 * Dos bloques: el encabezado de página (`PageHero`) y el
 * calendario sobre la franja gris que ocupa el ancho completo del viewport. La
 * franja sale del contenedor a propósito —el fondo llega a los bordes de la
 * pantalla y solo el contenido se alinea con la columna del sitio—, así que el
 * `Container` va dentro de la sección y no al revés.
 *
 * El calendario es una tabla real armada desde `inscriptionCalendar.ts`; el PNG
 * del diseño queda solo como descarga. Si cambia una fecha, se edita ese módulo.
 */
export const ScheduleView = async () => {
  const t = await getT();

  return (
    <>
      <PageHero
        crumbs={[crumb(t, "home", "nav.home"), { label: t("page.schedule") }]}
        title={t("page.schedule")}
        description={t("schedule.subtitle")}
      />

      {/* Filtros. Van en su propia banda, del mismo gris que la del calendario,
          así que las dos se leen como una sola región: primero con qué acotar,
          debajo lo acotado.

          `Suspense` es requisito de Next, no adorno: `ScheduleFilters` lee la URL
          con `useSearchParams`, y sin frontera el prerender estático de esta
          página (`revalidate = 300`) falla. Con ella la página sigue siendo
          estática y solo la barra espera al cliente. */}
      <div className="mt-8 bg-surface-muted pt-10 md:mt-10 md:pt-12">
        <Container>
          <Suspense fallback={<div className="h-11" />}>
            <ScheduleFilters
              sports={SCHEDULE_SPORTS}
              categories={SCHEDULE_CATEGORIES}
            />
          </Suspense>
        </Container>
      </div>

      <section
        aria-labelledby="schedule-host"
        className="bg-surface-muted py-12 md:py-16"
      >
        <Container className="flex flex-col items-center gap-6">
          <h2
            id="schedule-host"
            className="text-center text-2xl font-bold text-brand-primary md:text-3xl"
          >
            {t("schedule.host")}
          </h2>

          <InscriptionCalendar stages={INSCRIPTION_STAGES} />
        </Container>
      </section>

      <ProgramSection />
    </>
  );
};
