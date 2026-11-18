import { Suspense } from "react";
import { Container } from "@/components/UX-UI/Container";
import { ScheduleFilters } from "../components/ScheduleFilters";
import { ScheduleTable } from "../components/ScheduleTable";
import { SCHEDULE_CATEGORIES, SCHEDULE_SPORTS } from "../data";
import { getT } from "@/i18n/server";

/**
 * Programa deportivo: título sobre blanco y calendario de cierres en la franja
 * gris a todo el ancho (por eso el `Container` va dentro de la sección).
 */
export const ScheduleView = async () => {
  const t = await getT();

  return (
    <>
      <Container className="flex flex-col items-center gap-2 pt-16 pb-12 text-center md:pt-24">
        <h1 className="text-display-xs text-neutral-900">
          {t("schedule.title")}
        </h1>

        {/* Va en `p` y no en `h2`: nombra la edición de los Juegos, no abre una
            sección. Como encabezado dejaría un nivel colgando sobre el título de
            la franja gris, que sí encabeza contenido. */}
        <p className="text-heading-xhuge max-w-2xl text-neutral-900">
          {t("schedule.subtitle")}
        </p>
      </Container>

      {/* Filtros. Van en su propia banda, del mismo gris que la del calendario,
          así que las dos se leen como una sola región: primero con qué acotar,
          debajo lo acotado.

          `Suspense` es requisito de Next, no adorno: `ScheduleFilters` lee la URL
          con `useSearchParams`, y sin frontera el prerender estático de esta
          página (`revalidate = 300`) falla. Con ella la página sigue siendo
          estática y solo la barra espera al cliente. */}
      <div className="bg-surface-muted pt-10 md:pt-12">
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
            className="text-center text-2xl font-bold text-green-500 md:text-3xl"
          >
            {t("schedule.host")}
          </h2>

          {/* Leyenda del color de las celdas. El cuadro es decorativo: lo que
              explica qué significa el verde es el texto que va al lado. */}
          <p className="flex items-center gap-2 text-sm leading-5 text-neutral-900">
            <span
              aria-hidden
              className="size-3 shrink-0 rounded-[2px] bg-green-500"
            />
            {t("schedule.legend")}
          </p>

          <ScheduleTable />
        </Container>
      </section>
    </>
  );
};
