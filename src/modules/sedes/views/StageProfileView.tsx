import { MOSTRAR } from "@/config/pendientes";
import { Check, Landmark, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/components/UX-UI/Container";
import { mapLink } from "@/components/UX-UI/mapLink";
import { SportPictogram } from "@/components/UX-UI/SportIcon/SportPictogram";
import { crumb, routeHref } from "@/config/routes";
import { getLocale, getT } from "@/i18n/server";
import { MedalDot } from "@/modules/competition/components/MedalDot";
import { formatDateRange } from "@/modules/competition/dates";
import type { Etapa } from "@/modules/competition/etapa";
import { medalsAtVenues } from "@/modules/competition/lookups";
import { datosDe } from "@/modules/competition/porEtapa";
import { getDelegation, getEvent, getSport, registrationsOfEvent } from "@/modules/competition/queries";
import { competitionSnapshot } from "@/modules/competition/snapshot";
import type { Venue as Stage } from "@/modules/competition/types";
import { NowCard, nowKey, Panel } from "@/modules/sports/components/SportPanels";
import { MedalChips } from "@/shared/components/competition/MedalChips";
import { ScopedCalendar } from "@/shared/components/competition/ScopedCalendar";
import { ScopedFilters } from "@/shared/components/competition/ScopedFilters";
import { ProfileIntro } from "@/shared/components/entity/ProfileIntro";
import { PorEtapa } from "@/shared/components/etapa/PorEtapa";
import { SoloEn } from "@/shared/components/etapa/SoloEn";
import { PageHero } from "@/shared/components/PageHero";
import { stageAddress, stagePhoto } from "../components/EscenarioCard";
import type { Venue as Sede } from "../data";
import { regionOf, stagesOfSede } from "../model";

/** Otros escenarios de la sede que se sugieren al final. */
const OTHERS_SHOWN = 3;

/** Pruebas con medallas que se listan; el conteo de arriba sí es el total. */
const MEDAL_EVENTS_SHOWN = 6;

const ROW = "flex min-h-11 items-center gap-3 border-t border-border py-1.5 first:border-t-0";
const BUTTON = "inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-extrabold";

/**
 * Ficha del escenario, con la estructura de la del deporte. Por etapa: sin programación ni medallas
 * en `sin-contenido`, sin resultados en `antes`, medallas finales en `despues`.
 */
export const StageProfileView = async ({ stage, sede }: { stage: Stage; sede: Sede }) => {
  const t = await getT();
  const locale = await getLocale();
  const address = stageAddress(stage);
  const region = regionOf(sede);
  const sports = stage.sportIds.flatMap((id) => getSport(id) ?? []);
  // Sin contenido cargado no hay programación ni medallas, aunque el modelo de ejemplo las tenga.
  const sessionsAt = (etapa: Etapa) => (etapa === "sin-contenido" ? [] : datosDe(etapa).listSessions({ venueId: stage.id }));
  const sessions = sessionsAt("en-juego");
  const sessionsOf = (sportId: string) => sessions.filter((s) => getEvent(s.eventId)?.sportId === sportId).length;
  const facts = (etapa: Etapa) => {
    const own = sessionsAt(etapa);
    const dates = own.map((s) => s.date).sort();
    const delegations = new Set(
      own.flatMap((s) => [...(s.sides ?? []), ...registrationsOfEvent(s.eventId).map((r) => r.delegationId)]),
    );
    return [
      { label: t("entity.facts.dates"), value: dates.length ? formatDateRange(locale, { start: dates[0], end: dates[dates.length - 1] }) : t("stages.pending") },
      { label: t("entity.facts.sports"), value: sports.length },
      { label: t("entity.facts.sessions"), value: own.length },
      { label: t("sportPage.facts.delegations"), value: delegations.size },
    ];
  };
  const medalsOf = (etapa: Etapa) => (etapa === "sin-contenido" ? [] : medalsAtVenues([stage.id], etapa));
  const others = stagesOfSede(sede.slug).filter((other) => other.id !== stage.id).slice(0, OTHERS_SHOWN);
  const hasCoords = stage.lat !== undefined && stage.lng !== undefined;
  const directions = stage.mapUrl ?? mapLink(hasCoords ? `${stage.lat},${stage.lng}` : `${stage.name}, ${sede.mapQuery}`);
  const sedeHref = `${routeHref("venues")}/${sede.slug}`;
  const scope = { venueId: stage.id };
  // Torneo terminado: el navegador lo recorta a la etapa (`porEtapa`) y no viajan cuatro copias.
  const snapshot = competitionSnapshot(scope, "despues");
  const sinProgramacion = { ...snapshot, events: [], registrations: [], results: [], sessions: [] };

  return (
    <>
      <PageHero
        image={stagePhoto(stage)}
        crumbs={[
          crumb(t, "home", "nav.home"),
          crumb(t, "venues"),
          { label: sede.name, href: sedeHref },
          { label: stage.name },
        ]}
        title={stage.name}
        // Foto clara bajo la miga y el título: velo parejo para sostener el contraste del texto blanco.
        className="[&>.page-hero-scrim]:bg-hero-veil/60"
      >
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <p className="flex min-w-0 flex-1 basis-96 flex-wrap items-center gap-2.5 text-[15px] font-semibold text-brand-primary-100">
            {MOSTRAR.venueLevel && (
              <span className="rounded-full bg-dark-blue-500 px-2.5 py-1 text-xs font-extrabold tracking-wider text-white uppercase">
                {t(`venues.levelOne.${sede.level}`)}
              </span>
            )}
            {region && (
              <Image
                src={`/images/delegaciones/${region.flag}.png`}
                alt=""
                width={26}
                height={17}
                className="h-4.25 w-6.5 rounded-[3px] object-cover"
              />
            )}
            <span>
              {[sede.name, address].filter(Boolean).join(" · ")}
            </span>
          </p>
        </div>
      </PageHero>

      <Container className="flex flex-col gap-6 pt-8 pb-8">
        <PorEtapa
          clave={(etapa) => JSON.stringify(facts(etapa))}
          vista={(etapa) => (
            <ProfileIntro
              label={t("stagePage.about")}
              badge={<Landmark aria-hidden className="size-12 text-ink-soft" strokeWidth={1.5} />}
              facts={facts(etapa)}
            >
              <div className="flex w-full flex-col gap-2 sm:max-w-72">
                <a
                  href={directions}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${BUTTON} justify-center bg-green-500 text-white hover:bg-green-500-dark`}
                >
                  <MapPin aria-hidden className="size-4" />
                  {t("entity.venue.directions")}
                  <span className="sr-only"> ({t("sportsHub.newTab")})</span>
                </a>
                <Link href={sedeHref} className={`${BUTTON} justify-center border border-green-500 text-brand-primary-dark hover:bg-brand-primary-50`}>
                  {t("stagePage.viewSede", { name: sede.name })}
                </Link>
              </div>
            </ProfileIntro>
          )}
        />
      </Container>

      <div className="bg-surface-muted pt-10 pb-12 md:pt-14 md:pb-16">
        <Container>
          <SoloEn etapas={["antes", "en-juego", "despues"]}>
            <Suspense fallback={null}>
              <ScopedFilters scope={scope} data={snapshot} fields={["sport", "delegation", "status"]} porEtapa />
            </Suspense>
          </SoloEn>
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
            <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-7">
              <div className="order-1 min-w-0 md:col-span-2 lg:order-none lg:col-span-1">
                <PorEtapa
                  clave={(etapa) => (etapa === "sin-contenido" ? etapa : "programa")}
                  vista={(etapa) => (
                    <Suspense fallback={<div className="h-96 rounded-[22px] bg-surface" />}>
                      <ScopedCalendar
                        scope={scope}
                        data={etapa === "sin-contenido" ? sinProgramacion : snapshot}
                        basePath={`/escenarios/${stage.id}`}
                        title={t("stagePage.calendarTitle")}
                        emptyMessage={t("stagePage.calendarEmpty")}
                        showSport
                        porEtapa={etapa !== "sin-contenido"}
                      />
                    </Suspense>
                  )}
                />
              </div>

              <Panel id="ubicacion" title={t("sedes.location")} className="order-6 md:col-span-2 lg:order-none lg:col-span-1">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span aria-hidden className="flex size-11 flex-none items-center justify-center rounded-xl bg-brand-primary-50">
                      <MapPin className="size-5.5 text-green-500" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[15px] font-bold text-ink">{address ?? t("stages.addressPending")}</p>
                      <p className="text-[13px] text-neutral-600">
                        {sede.name}
                        {hasCoords && ` · ${stage.lat!.toFixed(2)}°, ${stage.lng!.toFixed(2)}°`}
                      </p>
                    </div>
                  </div>
                  <a
                    href={directions}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${BUTTON} w-full justify-center bg-green-500 text-white hover:bg-green-500-dark sm:w-auto`}
                  >
                    {t("entity.venue.directions")}
                    <span className="sr-only"> ({t("sportsHub.newTab")})</span>
                  </a>
                </div>
              </Panel>

              {others.length > 0 && (
                <section aria-labelledby="otros-title" className="order-7 flex flex-col gap-3 md:col-span-2 lg:order-none lg:col-span-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pl-1">
                    <h2 id="otros-title" className="text-xl leading-7 font-extrabold text-ink">
                      {t("stagePage.others", { name: sede.name })}
                    </h2>
                    <Link href={sedeHref} className="inline-flex min-h-11 items-center text-sm font-extrabold text-brand-primary hover:underline">
                      {t("stagePage.viewSede", { name: sede.name })}
                    </Link>
                  </div>
                  <ul className="grid list-none gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {others.map((other) => (
                      <li key={other.id}>
                        <Link href={`/escenarios/${other.id}`} className="group flex h-full flex-col overflow-hidden rounded-[22px] bg-surface">
                          <span className="relative block aspect-[16/10] overflow-hidden bg-surface-muted">
                            <Image
                              src={stagePhoto(other)}
                              alt=""
                              fill
                              sizes="(min-width: 1280px) 260px, (min-width: 640px) 45vw, 90vw"
                              className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                            />
                          </span>
                          <span className="flex flex-col gap-0.5 p-4">
                            <b className="text-[15px] font-extrabold text-ink group-hover:underline">{other.name}</b>
                            <span className="text-[13px] text-neutral-600">
                              {other.sportIds.length} {t("sedes.sports")}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <div className="contents lg:flex lg:flex-col lg:gap-7">
              <PorEtapa
                clave={(etapa) => (etapa === "sin-contenido" ? etapa : nowKey(scope, etapa))}
                vista={(etapa) =>
                  etapa === "sin-contenido" ? (
                    <Panel title={t("stagePage.now")} isEmpty emptyMessage={t("sportPage.nowEmpty")} className="order-2 lg:order-none" />
                  ) : (
                    <NowCard filter={scope} etapa={etapa} title={t("stagePage.now")} className="order-2 lg:order-none" />
                  )
                }
              />

              <Panel
                id="accesibilidad"
                title={t("stagePage.accessibility")}
                isEmpty={stage.accessibility.length === 0}
                emptyMessage={t("stagePage.accessibilityEmpty")}
                className="order-3 lg:order-none"
              >
                <ul className="flex list-none flex-col">
                  {stage.accessibility.map((item) => (
                    <li key={item} className={`${ROW} text-sm font-bold text-ink`}>
                      <span aria-hidden className="flex size-8 flex-none items-center justify-center rounded-[10px] bg-brand-primary-50">
                        <Check className="size-4.5 text-green-500" strokeWidth={2.5} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </Panel>

              <Panel
                id="deportes"
                title={t("stagePage.sports")}
                isEmpty={sports.length === 0}
                emptyMessage={t("stagePage.sportsEmpty")}
                className="order-4 lg:order-none"
              >
                <ul className="flex list-none flex-col">
                  {sports.map((sport) => (
                    <li key={sport.id} className={ROW}>
                      <span className="flex size-9 flex-none items-center justify-center rounded-xl bg-surface-muted">
                        <SportPictogram sportId={sport.id} name={sport.name} size={28} className="size-7 text-ink-soft" />
                      </span>
                      <Link href={`/deportes/${sport.id}`} className="flex min-h-11 min-w-0 flex-1 items-center text-sm font-semibold text-ink hover:underline">
                        {sport.name}
                      </Link>
                      {sessionsOf(sport.id) > 0 && (
                        <span data-etapa-oculta="sin-contenido" className="text-[13px] text-neutral-600">
                          {t("stagePage.sessionsIn", { count: sessionsOf(sport.id) })}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </Panel>

              <PorEtapa
                clave={(etapa) => JSON.stringify(medalsOf(etapa).map((m) => [m.sessionId, m.type, m.delegationId, m.athleteId]))}
                vista={(etapa) => {
                  const medals = medalsOf(etapa);
                  const medalCount = { gold: 0, silver: 0, bronze: 0 };
                  for (const medal of medals) medalCount[medal.type] += 1;
                  const medalEvents = [...Map.groupBy(medals, (medal) => medal.eventId)].slice(0, MEDAL_EVENTS_SHOWN);
                  return (
                      <Panel
                        id="medallas"
                        title={t("entity.venue.medals")}
                        isEmpty={medals.length === 0}
                        emptyMessage={t("stagePage.medalsEmpty")}
                        className="order-5 lg:order-none"
                      >
                        <div className="flex flex-wrap gap-4 border-b border-border pb-4"><MedalChips count={medalCount} large /></div>
                        <ul className="flex list-none flex-col divide-y divide-border">
                          {medalEvents.map(([eventId, rows]) => {
                            const event = getEvent(eventId);
                            return (
                              <li key={eventId} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
                                <Link href={`/resultados/${eventId}`} className="text-sm font-extrabold text-ink hover:underline">
                                  {getSport(event?.sportId ?? "")?.name} · {event?.name} · {event?.gender}
                                </Link>
                                <ul className="flex list-none flex-col gap-1 text-[13px] text-neutral-600">
                                  {rows.map((medal) => (
                                    <li key={`${medal.sessionId}-${medal.delegationId}-${medal.athleteId ?? ""}`} className="flex items-center gap-1.5">
                                      <MedalDot type={medal.type} />
                                      {t(`medals.type.${medal.type}`)} · {getDelegation(medal.delegationId)?.name}
                                    </li>
                                  ))}
                                </ul>
                              </li>
                            );
                          })}
                        </ul>
                      </Panel>
                  );
                }}
              />
            </div>
          </div>
        </Container>
      </div>
    </>
  );
};
