import Image from "next/image";
import { Suspense } from "react";
import { Container } from "@/components/UX-UI/Container";
import { mapLink } from "@/components/UX-UI/mapLink";
import { getT } from "@/i18n/server";
import { listVenues } from "@/modules/competition/queries";
import type { Venue as Stage } from "@/modules/competition/types";
import { EscenarioCard } from "../components/EscenarioCard";
import { SedesExplorer } from "../components/SedesExplorer";
import { VENUE_LEVELS, VENUES as ALL_VENUES } from "../data";
import { EXAMPLE_STAGES } from "../stages";
import { crumb, ROUTES } from "@/config/routes";
import { PageHero } from "@/shared/components/PageHero";

/**
 * Sedes de los Juegos.
 *
 * Misma pieza que «Delegaciones»: hero común, rótulo de diseño como `h2` y un
 * mosaico de banderas con el nombre debajo. Son once nombres cortos y de un
 * vistazo se busca el propio, así que en cuadrícula y no en lista.
 *
 * Las once caben en una sola fila desde `lg`, así que aquí el mosaico no llega a
 * tener fila incompleta; el centrado por flex se conserva igual para que las dos
 * secciones se comporten igual cuando cambie el número.
 */
/** El carrusel y los grupos siguen el orden de los niveles: principales, subsedes, alternas. */
const VENUES = VENUE_LEVELS.flatMap((level) =>
  ALL_VENUES.filter((venue) => venue.level === level),
);

export const SedesView = async () => {
  const t = await getT();
  const title = t(ROUTES.venues.labelKey);

  // Escenarios por sede. Bogotá sale del modelo de la final (todos sus
  // escenarios están ahí); las demás sedes llevan escenarios DE PRUEBA de
  // `stages.ts`, porque el modelo no los tiene. Cuando exista el dato de sede en
  // el modelo, aquí se agrupa por él.
  const stagesBySede = new Map<string, Stage[]>(
    VENUES.flatMap((venue): [string, Stage[]][] => {
      const items =
        venue.slug === "bogota-dc" ? listVenues() : EXAMPLE_STAGES[venue.slug];
      return items?.length ? [[venue.slug, items]] : [];
    }),
  );

  return (
    <>
      <PageHero
        crumbs={[crumb(t, "home", "nav.home"), { label: title }]}
        title={title}
        description={t("venues.body")}
      />

      <section className="pt-10 pb-12 md:pt-14 md:pb-16">
        {/* `h2` (el `h1` es del hero). OJO: el 11 va quemado en el arte; si cambia
            `VENUES`, hay que reexportarlo. El nombre accesible sale del `alt`. */}
        <Container className="flex justify-center">
          <h2 className="flex w-full justify-center">
            <Image
              src="/images/titulo-sedes.png"
              alt={t("venues.titleAlt", {
                count: VENUES.filter((venue) => venue.level !== "alterna").length,
              })}
              width={987}
              height={331}
              sizes="(min-width: 768px) 360px, 90vw"
              className="h-auto w-full max-w-[360px]"
            />
          </h2>
        </Container>

        {/* El arte dice 11; el total real incluye las alternas. */}
        <Container className="mt-3">
          <p className="text-center text-sm text-neutral-600">
            {t("venues.total", {
              total: VENUES.length,
              main: VENUES.filter((venue) => venue.level !== "alterna").length,
              alt: VENUES.filter((venue) => venue.level === "alterna").length,
            })}
          </p>
        </Container>

        <Container className="mt-2">
          <Suspense>
            <SedesExplorer
              sedes={VENUES.map((venue) => ({
                slug: venue.slug,
                name: venue.name,
                initials: venue.initials,
                mapHref: mapLink(venue.mapQuery),
                stageCount: stagesBySede.get(venue.slug)?.length ?? 0,
                level: venue.level,
                hasFlag: venue.hasFlag,
                sports: venue.sports,
              }))}
              panels={Object.fromEntries(
                [...stagesBySede].map(([slug, items]) => [
                  slug,
                  <ul
                    key={slug}
                    className="flex list-none flex-wrap justify-center gap-6"
                  >
                    {items.map((venue, index) => (
                      <li
                        key={venue.id}
                        className="animate-fade-up w-full sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
                        style={{ animationDelay: `${index * 70}ms` }}
                      >
                        <EscenarioCard
                          venue={venue}
                          city={VENUES.find((v) => v.slug === slug)?.name ?? ""}
                        />
                      </li>
                    ))}
                  </ul>,
                ]),
              )}
              defaultSlug={[...stagesBySede.keys()][0] ?? VENUES[0].slug}
            />
          </Suspense>
        </Container>
      </section>
    </>
  );
};
