import Image from "next/image";
import { Suspense } from "react";
import { Container } from "@/components/UX-UI/Container";
import { ScheduleFilters } from "../components/ScheduleFilters";
import { SCHEDULE_CATEGORIES, SCHEDULE_SPORTS } from "../data";
import { getT } from "@/i18n/server";

/**
 * Programa deportivo: el calendario de cierres de inscripción.
 *
 * Dos bloques, como en el diseño: el título y su antetítulo sobre blanco, y el
 * calendario sobre la franja gris que ocupa el ancho completo del viewport. La
 * franja sale del contenedor a propósito —el fondo llega a los bordes de la
 * pantalla y solo el contenido se alinea con la columna del sitio—, así que el
 * `Container` va dentro de la sección y no al revés.
 *
 * El calendario es una imagen, no una tabla. Es lo que hay: el arte viene cerrado
 * del diseño y la fecha de la reunión no daba para reconstruirlo. Tiene dos costes
 * que conviene tener presentes:
 *
 * 1. Todo lo que dice la tabla vive en el `alt`. Si cambia una fecha hay que
 *    reexportar el PNG y actualizar el texto alternativo, o el sitio dirá dos
 *    cosas distintas según cómo se lea.
 * 2. Se escala al ancho disponible manteniendo su proporción, así que en móvil la
 *    tabla entra entera pero su letra queda muy pequeña. Es una tabla de seis
 *    columnas reducida a 375px: quien la lea ahí tendrá que ampliar con el gesto
 *    del navegador. El `alt` es la vía que no depende de la vista.
 *
 * Cuando haya tiempo, esto quiere ser una `<table>` de verdad.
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

          {/*
            La imagen se adapta al ancho disponible y conserva su proporción:
            `w-full` la ajusta a la columna y `h-auto` deja que el alto salga de
            las medidas declaradas, sin recorte ni deformación.
          */}
          <Image
            src="/images/Calendario.png"
            alt={t("schedule.calendarAlt")}
            width={2334}
            height={961}
            quality={90}
            sizes="(min-width: 1280px) 1240px, 100vw"
            className="h-auto w-full rounded-container"
          />
        </Container>
      </section>
    </>
  );
};
