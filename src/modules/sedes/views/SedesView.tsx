import Image from "next/image";
import { Suspense } from "react";
import { Breadcrumb } from "@/components/UX-UI/Breadcrumb";
import { Container } from "@/components/UX-UI/Container";
import { mapLink } from "@/components/UX-UI/mapLink";
import { getT } from "@/i18n/server";
import { listVenues } from "@/modules/competition/queries";
import type { Venue as Stage } from "@/modules/competition/types";
import { EscenarioCard } from "../components/EscenarioCard";
import { SedesExplorer } from "../components/SedesExplorer";
import { VENUES } from "../data";
import { EXAMPLE_STAGES } from "../stages";

/**
 * Sedes de los Juegos.
 *
 * Misma pieza que «Delegaciones»: rótulo entregado por diseño como `h1` y un
 * mosaico de banderas con el nombre debajo. Son once nombres cortos y de un
 * vistazo se busca el propio, así que en cuadrícula y no en lista.
 *
 * Las once caben en una sola fila desde `lg`, así que aquí el mosaico no llega a
 * tener fila incompleta; el centrado por flex se conserva igual para que las dos
 * secciones se comporten igual cuando cambie el número.
 */
export const SedesView = async () => {
  const t = await getT();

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
      <Container className="pt-6 md:pt-8">
        <Breadcrumb
          items={[
            { label: t("breadcrumb.home"), href: "/" },
            { label: t("venues.crumb") },
          ]}
        />
      </Container>

      <section className="mt-4 pb-12 md:mt-5 md:pb-16">
        {/* Rótulo entregado por diseño. El número vive dentro de la imagen, así
            que no se deriva de `VENUES.length`: hoy coinciden —11 y 11—, pero si
            entra o sale una sede hay que reexportar el arte además de tocar la
            lista. Es el encabezado (`h2`) de las sedes; el `h1` es el de la
            página. El nombre accesible sale del `alt`. */}
        <Container className="flex justify-center">
          <h1 className="flex w-full justify-center">
            <Image
              src="/images/titulo-sedes.png"
              alt="11 sedes participantes"
              width={987}
              height={331}
              sizes="(min-width: 768px) 360px, 90vw"
              priority
              className="h-auto w-full max-w-[360px]"
            />
          </h1>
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
                          place={
                            VENUES.find((v) => v.slug === slug)?.mapQuery ?? ""
                          }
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
