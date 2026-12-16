import { MOSTRAR } from "@/config/pendientes";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/components/UX-UI/Container";
import { RichText } from "@/components/UX-UI/RichText";
import { SportPictogram } from "@/components/UX-UI/SportIcon/SportPictogram";
import { crumb, routeHref } from "@/config/routes";
import { content } from "@/content/services";
import { dummyPhotosFor } from "@/content/services/dummyPhotos";
import { getT } from "@/i18n/server";
import { type Etapa, ETAPAS } from "@/modules/competition/etapa";
import {
  countMedalsOfAthlete,
  countMedalsOfDelegation,
  getSportByName,
} from "@/modules/competition/lookups";
import {
  medalRankOf,
  medalsBySportOfDelegation,
} from "@/modules/competition/medals";
import { datosDe } from "@/modules/competition/porEtapa";
import {
  athletesOfDelegation,
  getSport,
  sportsOfDelegation,
} from "@/modules/competition/queries";
import { competitionSnapshot } from "@/modules/competition/snapshot";
import type { Delegation } from "@/modules/competition/types";
import { PhotoGrid } from "@/modules/gallery/components/PhotoGrid";
import { SportBubbles } from "@/modules/sedes/components/SportBubbles";
import { toBubble } from "@/modules/sedes/model";
import { sedesOfSport, sedesOfSports } from "@/modules/sedes/sports";
import { NowCard, nowKey, Panel } from "@/modules/sports/components/SportPanels";
import { MedalChips } from "@/shared/components/competition/MedalChips";
import { PorEtapa } from "@/shared/components/etapa/PorEtapa";
import { ProfileIntro } from "@/shared/components/entity/ProfileIntro";
import { PageHero } from "@/shared/components/PageHero";
import { intentLettersOf } from "../compliance";
import { DelegationAthletes } from "../components/DelegationAthletes";
import { IntentLetters } from "../components/DelegationCompliance";
import { FichaCalendar, FichaFilters } from "../components/FichaPorEtapa";

/** Cuántos deportistas se ven antes de «Ver todos». */
const ATHLETES_SHOWN = 12;

/** Deportes a la vista en el lateral; el resto se despliega. */
const SPORTS_SHOWN = 6;

const ROW =
  "flex min-h-11 items-center gap-3 border-t border-border py-1.5 first:border-t-0";

// Misma bajada que `PageHero`: aquí cambia con la etapa y no cabe en su prop `description`.
const HERO_DESCRIPTION =
  "max-w-160 text-base leading-normal text-pretty text-hero-ink md:max-w-4xl xl:max-w-5xl";

/**
 * Ficha de la delegación con la estructura de la del deporte: resumen, filtros,
 * calendario y deportistas a la izquierda; ahora, medallas, deportes e inscripción
 * al lado. En móvil apila con `order`.
 */
export const DelegationProfileView = async ({
  delegation,
}: {
  delegation: Delegation;
}) => {
  const t = await getT();
  const editorial = await content.getEntityEditorial(
    "delegation",
    delegation.id,
  );
  // Sin fotos propias la galería nunca queda vacía: relleno de stock (CLAUDE.md, regla 6).
  const own = await content.listPhotos({
    albumSlug: delegation.id,
    limit: 1000,
  });
  const photos = own.items.length ? own.items : dummyPhotosFor(delegation.id);
  const athletes = athletesOfDelegation(delegation.id);
  const athleteCount = (sportId: string) =>
    athletes.filter((a) => a.sportId === sportId).length;
  const sports = sportsOfDelegation(delegation.id).sort(
    (a, b) => athleteCount(b.id) - athleteCount(a.id),
  );
  const letters = intentLettersOf(delegation.id);
  const scope = { delegationId: delegation.id };
  // Torneo terminado: el navegador lo recorta a la etapa (`FichaPorEtapa`).
  const snapshot = competitionSnapshot(scope, "despues");

  /** Lo que cambia con la etapa; sin nada cargado la ficha no tiene deportes ni deportistas. */
  const calcular = (etapa: Etapa) => {
    const vacio = etapa === "sin-contenido";
    const { listSessions, medals: all } = datosDe(etapa);
    return {
      athletes: vacio ? [] : athletes,
      medals: countMedalsOfDelegation(delegation.id, etapa),
      medalSports: medalsBySportOfDelegation(delegation.id, all),
      rank: medalRankOf(delegation.id, all),
      sessionCount: listSessions({ delegationId: delegation.id }).length,
      // Los deportes salen de la intención de participación: existen sin contenido cargado.
      sports,
    };
  };
  const porEtapa = Object.fromEntries(
    ETAPAS.map((etapa) => [etapa, calcular(etapa)]),
  ) as Record<Etapa, ReturnType<typeof calcular>>;
  const de = (etapa: Etapa) => porEtapa[etapa];
  const fact = (label: string, value: (etapa: Etapa) => number) => ({
    label,
    value: (
      <PorEtapa
        clave={(etapa) => (etapa === "sin-contenido" ? "—" : String(value(etapa)))}
        vista={(etapa) => (etapa === "sin-contenido" ? "—" : value(etapa))}
      />
    ),
  });

  const athletesOf = (etapa: Etapa) =>
    de(etapa).athletes.map((athlete) => ({
      id: athlete.id,
      name: athlete.name,
      sport: athlete.sport,
      sportId: getSportByName(athlete.sport)?.id,
      medals: countMedalsOfAthlete(athlete.id, etapa),
    }));

  const sportRow = (sport: (typeof sports)[number]) => (
    <li key={sport.id} className={ROW}>
      <span className="flex size-9 flex-none items-center justify-center rounded-xl bg-surface-muted">
        <SportPictogram
          sportId={sport.id}
          name={sport.name}
          size={28}
          className="size-7 text-ink-soft"
        />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <Link
          href={`/deportes/${sport.id}`}
          className="text-sm font-semibold text-ink hover:underline"
        >
          {sport.name}
        </Link>
        <span className="text-[13px] text-neutral-600">
          {sedesOfSport(sport.id).map((sede) => sede.name).join(" · ") || t("stages.pending")}
        </span>
      </span>
      <span data-etapa-oculta="sin-contenido" className="text-[13px] text-neutral-600">
        {t("delegationPage.athletesIn", { count: athleteCount(sport.id) })}
      </span>
    </li>
  );

  return (
    <>
      <PageHero
        crumbs={[
          crumb(t, "home", "nav.home"),
          crumb(t, "delegations"),
          { label: delegation.name },
        ]}
        title={delegation.name}
      >
        <PorEtapa
          clave={(etapa) =>
            etapa === "sin-contenido" ? "vacio" : String(de(etapa).rank)
          }
          vista={(etapa) => {
            if (etapa === "sin-contenido") return null;
            const { rank } = de(etapa);
            return (
              <>
                <p className={HERO_DESCRIPTION}>
                  {t("delegationPage.summary", {
                    sports: sports.length,
                    athletes: athletes.length,
                  })}
                </p>
                {rank && (
                  <p className="flex items-baseline gap-2 text-white md:absolute md:right-[var(--a11y-lane,2rem)] md:bottom-6">
                    <b className="text-5xl leading-none font-black">
                      {t("delegationPage.rankValue", { rank })}
                    </b>
                    <span className="text-lg font-light">
                      {t("delegationPage.rankLabel")}
                    </span>
                  </p>
                )}
              </>
            );
          }}
        />
      </PageHero>

      <Container className="flex flex-col gap-6 pt-8 pb-8">
        <ProfileIntro
          label={t("delegationPage.about")}
          heading={
            editorial?.description || letters.length
              ? t("delegationPage.about")
              : undefined
          }
          badge={
            delegation.flagUrl && (
              <Image
                src={delegation.flagUrl}
                alt=""
                width={64}
                height={44}
                className="h-11 w-16 rounded-md border border-border-soft object-cover"
              />
            )
          }
          facts={[
            fact(t("entity.facts.medals"), (e) => de(e).medals.total),
            { label: t("entity.facts.sports"), value: sports.length },
            fact(t("entity.facts.athletes"), (e) => de(e).athletes.length),
            fact(t("entity.facts.sessions"), (e) => de(e).sessionCount),
          ]}
        >
          {editorial?.description && (
            <div className="max-w-xl text-ink-soft">
              <RichText value={editorial.description} />
            </div>
          )}
          {letters.length > 0 && (
            <div
              role="group"
              aria-label={t("delegationPage.enrollment")}
              className="mt-1 flex flex-wrap gap-2"
            >
              <a
                href="#certificados"
                className="inline-flex min-h-11 items-center rounded-xl border border-green-500 px-4 text-sm font-extrabold text-brand-primary-dark hover:bg-brand-primary-50"
              >
                {t("entity.delegation.letters")}
              </a>
            </div>
          )}
        </ProfileIntro>
      </Container>

      <div className="bg-surface-muted pt-10 pb-12 md:pt-14 md:pb-16">
        <Container>
          <Suspense fallback={null}>
            <div data-etapa-oculta="sin-contenido">
            <FichaFilters
              scope={scope}
              data={snapshot}
              fields={["sport", "gender", "status"]}
            />
            </div>
          </Suspense>
          {/* Con `order` el DOM sigue el orden de escritorio; unificarlo exige reescribir las dos columnas (pendiente). */}
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
            {/* Sin contenido se oculta la columna de competencia y deportes y sedes ocupan el ancho. */}
            <div data-etapa-oculta="sin-contenido" className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-7">
              <div className="order-1 min-w-0 md:col-span-2 lg:order-none lg:col-span-1">
                <Suspense
                  fallback={<div className="h-96 rounded-[22px] bg-surface" />}
                >
                  <FichaCalendar
                    scope={scope}
                    data={snapshot}
                    basePath={`${routeHref("delegations")}/${delegation.id}`}
                    title={t("entity.delegation.calendar")}
                    emptyMessage={t("entity.delegation.calendarEmpty")}
                    showSport
                  />
                </Suspense>
              </div>

              <PorEtapa
                clave={(etapa) => JSON.stringify(athletesOf(etapa))}
                vista={(etapa) => (
                  <DelegationAthletes
                    id="deportistas"
                    title={t("entity.delegation.athletes")}
                    emptyMessage={t("entity.delegation.athletesEmpty")}
                    className="order-4 md:col-span-2 lg:order-none lg:col-span-1"
                    athletes={athletesOf(etapa)}
                    shown={ATHLETES_SHOWN}
                    directoryHref={`/deportistas?delegacion=${delegation.id}`}
                    caption={t("delegationPage.athletesCaption", {
                      name: delegation.name,
                    })}
                  />
                )}
              />
            </div>

            <div className="contents lg:flex lg:flex-col lg:gap-7">
              <PorEtapa
                clave={(etapa) =>
                  etapa === "sin-contenido" ? "vacio" : nowKey(scope, etapa)
                }
                vista={(etapa) =>
                  etapa === "sin-contenido" ? null : (
                    <NowCard
                      filter={scope}
                      etapa={etapa}
                      className="order-2 lg:order-none"
                    />
                  )
                }
              />

              <PorEtapa
                clave={(etapa) =>
                  JSON.stringify([de(etapa).medals, de(etapa).medalSports])
                }
                vista={(etapa) => {
                  const { medals, medalSports } = de(etapa);
                  if (etapa === "sin-contenido") return null;
                  return (
                    <Panel
                      id="medallas"
                      title={t("entity.facts.medals")}
                      isEmpty={medals.total === 0}
                      emptyMessage={t("entity.delegation.medalsNone")}
                      className="order-3 lg:order-none"
                    >
                      <div className="flex flex-wrap gap-4 border-b border-border pb-4">
                        <MedalChips count={medals} large />
                      </div>
                      <ul className="flex list-none flex-col">
                        {medalSports.map((row) => (
                          <li
                            key={row.sportId}
                            className={`${ROW} flex-wrap justify-between`}
                          >
                            <Link
                              href={`/deportes/${row.sportId}`}
                              className="text-sm font-semibold text-ink hover:underline"
                            >
                              {getSport(row.sportId)?.name ?? row.sportId}
                            </Link>
                            <span className="flex gap-1.5">
                              <MedalChips count={row} />
                            </span>
                          </li>
                        ))}
                      </ul>
                      <Link
                        href={routeHref("medals")}
                        className="inline-flex min-h-11 items-center justify-center text-sm font-extrabold text-brand-primary hover:underline"
                      >
                        {t("delegationPage.medalTable")}
                      </Link>
                    </Panel>
                  );
                }}
              />

              <PorEtapa
                clave={() => "ok"}
                vista={(etapa) => {
                  const lista = de(etapa).sports;
                  return (
                    <Panel
                      id="deportes"
                      title={t("entity.delegation.sports")}
                      isEmpty={lista.length === 0}
                      emptyMessage={t("entity.delegation.sportsEmpty")}
                      className="order-5 lg:order-none"
                    >
                      <ul className="flex list-none flex-col">
                        {lista.slice(0, SPORTS_SHOWN).map(sportRow)}
                      </ul>
                      {lista.length > SPORTS_SHOWN && (
                        <details className="group">
                          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center text-sm font-extrabold text-brand-primary hover:underline group-open:hidden">
                            {t("delegationPage.moreSports", { n: lista.length })}
                          </summary>
                          <ul className="flex list-none flex-col border-t border-border">
                            {lista.slice(SPORTS_SHOWN).map(sportRow)}
                          </ul>
                        </details>
                      )}
                    </Panel>
                  );
                }}
              />

              <PorEtapa
                clave={() => "ok"}
                vista={(etapa) => {
                  const sedes = sedesOfSports(de(etapa).sports.map((sport) => sport.id));
                  return (
                    <Panel
                      id="sedes"
                      title={t("entity.delegation.venues")}
                      isEmpty={sedes.length === 0}
                      emptyMessage={t("entity.delegation.venuesEmpty")}
                      className="order-6 lg:order-none"
                    >
                      <ul className="flex list-none flex-col">
                        {sedes.map(({ sede, sports: own }) => (
                          <li key={sede.slug} className="flex flex-col gap-2 border-t border-border py-3 first:border-t-0 first:pt-0">
                            <span className="flex flex-col">
                              <Link href={`/sedes/${sede.slug}`} className="text-sm font-semibold text-ink hover:underline">
                                {sede.name}
                              </Link>
                              <span className="text-[13px] text-neutral-600">
                                {MOSTRAR.venueLevel && `${t(`venues.levelOne.${sede.level}`)} · `}{own.map((sport) => sport.name).join(", ")}
                              </span>
                            </span>
                            <SportBubbles sports={own.map(toBubble)} name={sede.name} />
                          </li>
                        ))}
                      </ul>
                    </Panel>
                  );
                }}
              />

              <Panel
                id="certificados"
                title={t("entity.delegation.letters")}
                isEmpty={letters.length === 0}
                emptyMessage={t("entity.delegation.lettersEmpty")}
                className="order-7 lg:order-none"
              >
                <IntentLetters letters={letters} />
                <p className="text-xs text-neutral-600">
                  {t("entity.delegation.provisional")}
                </p>
              </Panel>
            </div>
          </div>
        </Container>
      </div>

      <Container className="py-10 md:py-14">
        <section
          aria-labelledby="delegacion-galeria"
          className="flex flex-col gap-5"
        >
          <h2
            id="delegacion-galeria"
            className="text-xl leading-7 font-extrabold text-ink"
          >
            {t("delegationPage.galleryTitle")}
          </h2>
          <PhotoGrid photos={photos} />
        </section>
      </Container>
    </>
  );
};
