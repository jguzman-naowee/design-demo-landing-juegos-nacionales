import { MOSTRAR } from "@/config/pendientes";
import { Suspense } from "react";
import Image from "next/image";
import { Carousel } from "@/components/UX-UI/Carousel";
import { Container } from "@/components/UX-UI/Container";
import { RichText } from "@/components/UX-UI/RichText";
import { SportPictogram } from "@/components/UX-UI/SportIcon/SportPictogram";
import { crumb } from "@/config/routes";
import { dummyPhotosFor } from "@/content/services/dummyPhotos";
import { content } from "@/content/services";
import { getLocale, getT } from "@/i18n/server";
import { formatDateRange, sportDateRange } from "@/modules/competition/dates";
import {
  getDelegation,
  listEvents,
  registrationsOfEvent,
} from "@/modules/competition/queries";
import { competitionSnapshot } from "@/modules/competition/snapshot";
import type { Sport } from "@/modules/competition/types";
import { SportLinks } from "@/modules/documents/components/SportLinks";
import { sedesOfSport } from "@/modules/sedes/sports";
import { buildSportEntries } from "@/modules/documents/sportsCatalog";
import { PorEtapa } from "@/shared/components/etapa/PorEtapa";
import { PageHero } from "@/shared/components/PageHero";
import { SportDescription } from "@/modules/sports/components/SportDescription";
import { ProfileIntro } from "@/shared/components/entity/ProfileIntro";
import { ScopedCalendar } from "@/shared/components/competition/ScopedCalendar";
import { ScopedFilters } from "@/shared/components/competition/ScopedFilters";
import {
  medalsKey,
  NowCard,
  nowKey,
  SportMedals,
  SportModalities,
  SportDelegations,
  SportRules,
  SportSedes,
} from "../components/SportPanels";

/**
 * Ficha única del deporte: resumen, calendario y resultados, sedes, medallero,
 * delegaciones y reglas. En móvil todo apila (calendario, ahora, sedes, medallero,
 * delegaciones, reglas) con `order`; en escritorio van dos columnas.
 */
export const SportProfileView = async ({ sport }: { sport: Sport }) => {
  const t = await getT();
  const locale = await getLocale();
  const editorial = await content.getEntityEditorial("sport", sport.id);
  const description = MOSTRAR.sportReview ? editorial?.description : undefined;
  // Sin fotos propias la galería nunca queda vacía: relleno de stock (CLAUDE.md, regla 6).
  const own = await content.listPhotos({ albumSlug: sport.id, limit: 12 });
  const gallery = own.items.length ? own.items : dummyPhotosFor(sport.id);
  const events = listEvents({ sportId: sport.id });
  const range = sportDateRange(sport.id);
  const modalities = [...new Set(events.map((event) => event.modality))];
  const sedeCount = sedesOfSport(sport.id).length;
  const delegations = [
    ...new Set(
      events.flatMap((e) =>
        registrationsOfEvent(e.id).map((r) => r.delegationId),
      ),
    ),
  ]
    .flatMap((id) => getDelegation(id) ?? [])
    .sort((a, b) => a.name.localeCompare(b.name, "es"));

  const manuals = await content.listDocuments({
    group: "instructivos",
    limit: 500,
  });
  const entry = buildSportEntries(manuals.items).find(
    (item) => item.key === sport.id,
  );

  const scope = { sportId: sport.id };
  // Torneo terminado: el navegador lo recorta a la etapa (`porEtapa`) y no viajan cuatro copias.
  const snapshot = competitionSnapshot(scope, "despues");

  const facts = [
    {
      label: t("entity.facts.dates"),
      value: range ? (
        <>
          <span data-etapa-oculta="sin-contenido">{formatDateRange(locale, range)}</span>
          <span data-etapa-oculta="antes en-juego despues">{t("stages.pending")}</span>
        </>
      ) : t("stages.pending"),
    },
    {
      label: t("entity.facts.modalities"),
      value: modalities.length ? modalities.join(", ") : t("stages.pending"),
    },
    { label: t("sportPage.facts.venues"), value: sedeCount || t("stages.pending") },
    { label: t("sportPage.facts.delegations"), value: delegations.length },
  ];

  const crumbs = [crumb(t, "home", "nav.home"), crumb(t, "sports"), { label: sport.name }];

  return (
    <>
      {/* Sin contenido se ve lo que existe antes de competir (sedes, delegaciones, reglas); lo de competencia se oculta. */}
      <div className="contents">
        <PageHero
          crumbs={crumbs}
          title={sport.name}
          description={[
            t(sport.kind === "team" ? "sports.team" : "sports.individual"),
            sport.paralympic && t("sports.paralympic"),
          ]
            .filter(Boolean)
            .join(" · ")}
        />

        <Container className="flex flex-col gap-6 pt-8 pb-8">
          <ProfileIntro
            label={t("sportPage.how")}
            heading={
              description || entry?.manual
                ? t("sportPage.how")
                : undefined
            }
            badge={
              <SportPictogram
                sportId={sport.id}
                name={sport.name}
                size={64}
                className="size-14 text-ink-soft"
              />
            }
            facts={facts}
          >
            {description && (
              <SportDescription
                sport={sport.name}
                summary={<RichText value={description} />}
                full={<RichText value={editorial?.longDescription ?? description} tone="strong" />}
              />
            )}
            {entry?.manual && (
              <div role="group" aria-label={t("sports.manuals")}>
                <SportLinks entry={entry} schedule={false} />
              </div>
            )}
          </ProfileIntro>
        </Container>

        <div className="bg-surface-faint pt-10 pb-8 md:pt-14">
          <Container>
            <Suspense fallback={null}>
              <div data-etapa-oculta="sin-contenido">
              <ScopedFilters
                scope={scope}
                data={snapshot}
                fields={["event", "gender", "round", "delegation", "status"]}
                porEtapa
              />
              </div>
            </Suspense>
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
              <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-7">
                <div data-etapa-oculta="sin-contenido" className="order-1 min-w-0 md:col-span-2 lg:order-none lg:col-span-1">
                  <Suspense
                    fallback={<div className="h-96 rounded-[22px] bg-surface" />}
                  >
                    <ScopedCalendar
                      scope={scope}
                      data={snapshot}
                      basePath={`/deportes/${sport.id}`}
                      title={t("sportPage.calendarTitle")}
                      emptyMessage={t("sports.noEvents")}
                      porEtapa
                    />
                  </Suspense>
                </div>
                <SportSedes
                  sportId={sport.id}
                  className="order-3 md:order-4 md:col-span-2 lg:order-none lg:col-span-1"
                />
              </div>
              <div className="contents lg:flex lg:flex-col lg:gap-7">
                <PorEtapa
                  clave={(etapa) => nowKey(scope, etapa)}
                  vista={(etapa) => (
                    <div data-etapa-oculta="sin-contenido" className="contents">
                      <NowCard filter={scope} etapa={etapa} className="order-2 lg:order-none" />
                    </div>
                  )}
                />
                <PorEtapa
                  clave={(etapa) => medalsKey(sport.id, etapa)}
                  vista={(etapa) => (
                    <div data-etapa-oculta="sin-contenido" className="contents">
                      <SportMedals sportId={sport.id} etapa={etapa} className="order-4 md:order-3 lg:order-none" />
                    </div>
                  )}
                />
                <SportDelegations
                  sportId={sport.id}
                  className="order-5 md:col-span-2 lg:order-none lg:col-span-1"
                />
                <SportModalities
                  sportId={sport.id}
                  className="order-5 md:col-span-2 lg:order-none lg:col-span-1"
                />
                <SportRules
                  editorial={editorial}
                  className="order-6 md:col-span-2 lg:order-none lg:col-span-1"
                />
              </div>
            </div>
          </Container>
        </div>

        <section
          data-etapa-oculta="sin-contenido"
          aria-labelledby="deporte-galeria"
          className="bg-surface py-8"
        >
          <Container>
            <h2
              id="deporte-galeria"
              className="text-xl leading-7 font-extrabold text-ink"
            >
              {t("sportPage.galleryTitle")}
            </h2>
          </Container>
          <Carousel aligned
            label={t("sportPage.galleryTitle")}
            className="mt-8"
            slides={gallery.map((photo) => (
              <div
                key={photo.id}
                className="relative h-54 w-80 overflow-hidden rounded-control bg-surface-muted"
              >
                <Image
                  src={photo.media.url}
                  alt={photo.media.alt}
                  fill
                  sizes="320px"
                  className="object-cover"
                />
              </div>
            ))}
          />
        </section>
      </div>
    </>
  );
};
