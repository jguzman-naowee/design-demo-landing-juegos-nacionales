import { MOSTRAR } from "@/config/pendientes";
import { Mountain, Gauge, Thermometer, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/UX-UI/Container";
import { SportPictogram } from "@/components/UX-UI/SportIcon/SportPictogram";
import { mapLink } from "@/components/UX-UI/mapLink";
import { TABLE_HEAD_CELL } from "@/components/UX-UI/table";
import { crumb } from "@/config/routes";
import { getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { MedalDot } from "@/modules/competition/components/MedalDot";
import type { Etapa } from "@/modules/competition/etapa";
import { medalsAtVenues } from "@/modules/competition/lookups";
import { datosDe } from "@/modules/competition/porEtapa";
import { getDelegation, getEvent, listSessions } from "@/modules/competition/queries";
import { MedalChips } from "@/shared/components/competition/MedalChips";
import { EntitySessions } from "@/shared/components/entity/EntitySessions";
import { EmptyState } from "@/shared/components/EmptyState";
import { PorEtapa } from "@/shared/components/etapa/PorEtapa";
import { PageHero } from "@/shared/components/PageHero";
import { SedeCard } from "../components/SedeCard";
import { ScrollRegion } from "@/shared/components/competition/ScrollRegion";
import { StagesPager } from "../components/StagesPager";
import { VENUES, type Venue as Sede } from "../data";
import { coordsOfSede, photoOf, regionOf, stagesOfSede, toBubble } from "../model";
import { sportsOfSede } from "../sports";
import { CLIMATE_OF_SEDE } from "../regions";

/** Cuántas competencias se muestran antes de enviar a la programación completa. */
const SESSIONS_SHOWN = 3;

/** Deportes que se nombran en la cabecera; el resto va como «+N». */
const SPORT_TAGS_SHOWN = 6;

/** Pruebas con medallas que se listan; el conteo de arriba sí es el total. */
const MEDAL_EVENTS_SHOWN = 6;

/**
 * Ficha de la sede (escenarios y programación DE PRUEBA). Por etapa: sin programación ni medallas
 * en `sin-contenido`, sin resultados en `antes`, medallas finales en `despues`.
 */
export const SedeProfileView = async ({ sede }: { sede: Sede }) => {
  const t = await getT();
  const stages = stagesOfSede(sede.slug);
  const sports = sportsOfSede(sede.slug);
  const region = regionOf(sede);
  const climate = MOSTRAR.venueClimate ? CLIMATE_OF_SEDE[sede.slug] : undefined;
  const coords = coordsOfSede(sede, stages);
  const others = VENUES.filter((venue) => (!MOSTRAR.venueLevel || venue.level === sede.level) && venue.slug !== sede.slug).slice(0, 3);

  // Sin contenido cargado no hay programación ni medallas, aunque el modelo de ejemplo las tenga.
  const sessionsOf = (etapa: Etapa) =>
    etapa === "sin-contenido"
      ? []
      : stages
          .flatMap((stage) => datosDe(etapa).listSessions({ venueId: stage.id }).map((session) => ({ session, stage })))
          .slice(0, SESSIONS_SHOWN);
  const medalsOf = (etapa: Etapa) =>
    etapa === "sin-contenido" ? [] : medalsAtVenues(stages.map((stage) => stage.id), etapa);

  const facts = [
    climate && { label: t("sedes.fact.altitude"), value: climate.altitude.toLocaleString("es-CO"), unit: "msnm", Icon: Mountain },
    climate && { label: t("sedes.fact.pressure"), value: `≈${climate.pressure}`, unit: "hPa", Icon: Gauge },
    climate && { label: t("sedes.fact.temperature"), value: String(climate.temperature), unit: "°C", Icon: Thermometer },
    coords && {
      label: t("stages.coords"),
      value: `${+Math.abs(coords.lat).toFixed(4)}°${coords.lat >= 0 ? "N" : "S"}`,
      unit: `${+Math.abs(coords.lng).toFixed(4)}°${coords.lng >= 0 ? "E" : "O"}`,
      Icon: MapPin,
    },
  ].filter((fact): fact is NonNullable<typeof fact> => Boolean(fact));

  return (
    <>
      <PageHero
        crumbs={[
          crumb(t, "home", "nav.home"),
          crumb(t, "venues"),
          ...(MOSTRAR.venueLevel ? [{ label: t(`venues.level.${sede.level}`) }] : []),
          { label: sede.name },
        ]}
        title={sede.name}
      >
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <div className="flex min-w-0 flex-1 basis-96 flex-col gap-4">
            <p className="flex flex-wrap items-center gap-2.5 text-[15px] font-semibold text-brand-primary-100">
              {MOSTRAR.venueLevel && (
                <span className="rounded-full bg-dark-blue-500 px-2.5 py-1 text-xs font-extrabold tracking-wider text-white uppercase">
                  {t(`venues.levelOne.${sede.level}`)}
                </span>
              )}
              {region && (
                <>
                  <Image
                    src={`/images/delegaciones/${region.flag}.png`}
                    alt=""
                    width={26}
                    height={17}
                    className="h-4.25 w-6.5 rounded-[3px] object-cover"
                  />
                  <span>{region.name}</span>
                </>
              )}
              <span>· {t(stages.length === 1 ? "sedes.stageOne" : "sedes.stageOther", { count: stages.length })}</span>
            </p>
            {sports.length === 0 && (
              <p className="text-sm font-semibold text-brand-primary-100">{t("sedes.sportsPending")}</p>
            )}
            {sports.length > 0 && (
              <ul aria-label={t("sedes.sportsListLabel")} data-etapa-oculta="sin-contenido" className="flex list-none flex-wrap gap-2">
                {sports.slice(0, SPORT_TAGS_SHOWN).map((sport) => (
                  <li key={sport.id} className="rounded-full bg-white/15 px-3 py-1 text-sm font-semibold text-white">
                    {sport.name}
                  </li>
                ))}
                {sports.length > SPORT_TAGS_SHOWN && (
                  <li className="rounded-full bg-white/15 px-3 py-1 text-sm font-extrabold text-white">
                    <span aria-hidden>+{sports.length - SPORT_TAGS_SHOWN}</span>
                    <span className="sr-only">{t("sedes.sportsExtra", { count: sports.length - SPORT_TAGS_SHOWN })}</span>
                  </li>
                )}
              </ul>
            )}
          </div>
        </div>
      </PageHero>

      <Container className="flex flex-col gap-14 pt-12 pb-0">
        {facts.length > 0 && (
          <section aria-labelledby="sede-datos" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="sede-datos" className="text-2xl leading-8 tracking-tight text-neutral-900">
                <span className="font-black">{t("sedes.data.bold")}</span>{" "}
                <span className="font-light">{t("sedes.data.light")}</span>
              </h2>
            </div>
            {/* 1 columna en móvil, 2 × 2 en tablet y fila desde lg. */}
            <dl className="grid grid-cols-1 rounded-2xl border border-border-soft bg-surface py-1 md:grid-cols-2 lg:flex lg:flex-wrap">
              {facts.map(({ label, value, unit, Icon }) => (
                <div key={label} className="flex min-w-0 flex-1 items-center gap-3.5 border-border-soft px-5 py-3.5 not-first:border-t md:nth-2:border-t-0 md:even:border-l lg:min-w-44 lg:border-t-0 lg:not-first:border-l">
                  <span aria-hidden className="flex size-11 flex-none items-center justify-center rounded-xl bg-brand-primary-50">
                    <Icon className="size-5.5 text-green-500" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-xs font-extrabold tracking-widest text-neutral-600 uppercase">{label}</dt>
                    <dd className="whitespace-nowrap">
                      <b className="text-[22px] leading-7 font-black text-ink">{value}</b>{" "}
                      <span className="text-[13px] font-semibold text-neutral-600">{unit}</span>
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
          </section>
        )}

        {sports.length > 0 && (
          <section aria-labelledby="sede-deportes" data-etapa-oculta="sin-contenido" className="flex flex-col gap-4">
            <h2 id="sede-deportes" className="text-2xl leading-8 tracking-tight text-neutral-900">
              <span className="font-black">{t("sedes.sportsTable.bold")}</span>{" "}
              <span className="font-light">{t("sedes.sportsTable.light")}</span>
            </h2>
            {/* Móvil: lista de filas sin alto máximo (el scroll interno atrapa el dedo). */}
            <ul className="flex list-none flex-col overflow-hidden rounded-2xl border border-border-soft bg-surface md:hidden [&>li:nth-child(even)]:bg-surface-soft">
              {sports.map((sport) => {
                const own = stages.filter((stage) => stage.sportIds.includes(sport.id));
                const count = own.reduce((total, stage) => total + listSessions({ venueId: stage.id, sportId: sport.id }).length, 0);
                return (
                  <li key={sport.id} className="flex items-center gap-3 px-4 py-1.5">
                    <span className="flex size-8 flex-none items-center justify-center rounded-full bg-brand-primary-50">
                      <SportPictogram sportId={sport.id} name="" size={22} className="object-contain" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <Link href={`/deportes/${sport.id}`} className="flex min-h-11 items-center font-bold text-ink hover:underline">
                        {sport.name}
                      </Link>
                      <span className="block pb-1.5 text-xs text-neutral-600">{own.map((stage) => stage.name).join(" · ")}</span>
                    </span>
                    <span className="text-sm font-bold tabular-nums text-ink">
                      <span data-etapa-oculta="sin-contenido">{count}</span>
                      <span data-etapa-oculta="antes en-juego despues">—</span>
                      <span className="sr-only"> {t("sedes.col.sessions")}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <ScrollRegion
              label={`${t("sedes.sportsTable.bold")} ${t("sedes.sportsTable.light")}`}
              className="hidden rounded-2xl border border-border-soft bg-surface md:block"
              scrollerClassName="max-h-96 overflow-y-auto"
            >
              <table className="w-full min-w-120 border-collapse text-left text-sm">
                <thead className="sticky top-0 z-10">
                  <tr>
                    <th scope="col" className={cn(TABLE_HEAD_CELL, "px-4")}>{t("sedes.col.sport")}</th>
                    <th scope="col" className={cn(TABLE_HEAD_CELL, "px-4")}>{t("sedes.col.stages")}</th>
                    <th scope="col" className={cn(TABLE_HEAD_CELL, "px-4 text-right")}>{t("sedes.col.sessions")}</th>
                  </tr>
                </thead>
                <tbody className="[&>tr:nth-child(even)]:bg-surface-soft">
                  {sports.map((sport) => {
                    const own = stages.filter((stage) => stage.sportIds.includes(sport.id));
                    const count = own.reduce((total, stage) => total + listSessions({ venueId: stage.id, sportId: sport.id }).length, 0);
                    return (
                      <tr key={sport.id}>
                        <th scope="row" className="px-4 py-1.5 font-normal">
                          <Link href={`/deportes/${sport.id}`} className="relative inline-flex items-center gap-2.5 font-bold text-ink after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-[''] hover:underline">
                            <span className="flex size-8 flex-none items-center justify-center rounded-full bg-brand-primary-50">
                              <SportPictogram sportId={sport.id} name="" size={22} className="object-contain" />
                            </span>
                            {sport.name}
                          </Link>
                        </th>
                        <td className="px-4 py-1.5 text-neutral-600">{own.map((stage) => stage.name).join(" · ")}</td>
                        <td className="px-4 py-1.5 text-right font-bold tabular-nums text-ink">
                          <span data-etapa-oculta="sin-contenido">{count}</span>
                          <span data-etapa-oculta="antes en-juego despues">—</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </ScrollRegion>
          </section>
        )}

        <section aria-labelledby="sede-escenarios" className="flex flex-col gap-5">
          <h2 id="sede-escenarios" className="text-2xl leading-8 tracking-tight text-neutral-900">
            <span className="font-black">{t(stages.length === 1 ? "sedes.stagesTitle.boldOne" : "sedes.stagesTitle.bold", { count: stages.length })}</span>{" "}
            <span className="font-light">{t("sedes.stagesTitle.light")}</span>
          </h2>
          {stages.length === 0 ? (
            <EmptyState message={t("entity.venue.stagesEmpty")} />
          ) : (
            <StagesPager
              stages={stages.map((stage) => ({
                id: stage.id,
                name: stage.name,
                address: stage.address,
                photo: stage.photoUrl ?? photoOf(stage.id),
                sports: stage.sportIds.flatMap((id) => sports.filter((sport) => sport.id === id)).map(toBubble),
                accessibility: stage.accessibility,
              }))}
            />
          )}
        </section>

        <section aria-labelledby="sede-competencias" className="grid gap-5 lg:grid-cols-2">
          <div className="flex flex-col gap-3">
            <h2 id="sede-competencias" className="text-2xl leading-7.5 font-black text-neutral-900">
              {t("sedes.competitions")}
            </h2>
            <PorEtapa
              clave={(etapa) => JSON.stringify(sessionsOf(etapa).map(({ session }) => [session.id, session.status, session.sides]))}
              vista={(etapa) => {
                const sessions = sessionsOf(etapa);
                return sessions.length === 0 ? (
                  <EmptyState message={t("sedes.competitionsEmpty")} className="flex-1 rounded-container border border-border-soft sm:min-h-40" />
                ) : (
                  <>
                    <EntitySessions items={sessions.map(({ session, stage }) => ({ session, venueName: stage.name }))} />
                    <Link
                      href={`/calendario-resultados?sede=${sede.slug}`}
                      className="inline-flex min-h-11 w-fit items-center rounded-xl border border-green-500 px-5 text-sm font-extrabold text-brand-primary-dark hover:bg-brand-primary-50"
                    >
                      {t("sedes.viewAll")}
                    </Link>
                  </>
                );
              }}
            />
          </div>

          <div className="flex flex-col gap-3">
            <h2 className="text-2xl leading-7.5 font-black text-neutral-900">{t("sedes.location")}</h2>
            <a
              href={mapLink(sede.mapQuery)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-24 flex-1 flex-col items-center justify-center gap-2 rounded-container sm:min-h-40 border border-brand-primary-100 bg-brand-primary-50 font-bold text-brand-primary-dark hover:bg-brand-primary-100"
            >
              <MapPin aria-hidden className="size-6" />
              {t("entity.venue.directions")} · {sede.name}
              <span className="sr-only"> ({t("sportsHub.newTab")})</span>
            </a>
          </div>
        </section>

        <section aria-labelledby="sede-medallas" className="flex flex-col gap-3">
          <h2 id="sede-medallas" className="text-2xl leading-7.5 font-black text-neutral-900">
            {t("entity.venue.medals")}
          </h2>
          <PorEtapa
            clave={(etapa) => JSON.stringify(medalsOf(etapa).map((m) => [m.sessionId, m.type, m.delegationId, m.athleteId]))}
            vista={(etapa) => {
              const medals = medalsOf(etapa);
              const medalCount = { gold: 0, silver: 0, bronze: 0 };
              for (const medal of medals) medalCount[medal.type] += 1;
              const medalEvents = [...Map.groupBy(medals, (medal) => medal.eventId)].slice(0, MEDAL_EVENTS_SHOWN);
              return medals.length === 0 ? (
                <EmptyState message={t("entity.venue.medalsNone")} className="rounded-container border border-border-soft sm:min-h-40" />
              ) : (
                <div className="rounded-container border border-border-soft bg-surface px-5 py-4">
                  <div className="flex flex-wrap gap-4 border-b border-border-soft pb-4">
                    <MedalChips count={medalCount} large />
                  </div>
                  <ScrollRegion label={t("entity.venue.medals")}>
                    <table className="w-full min-w-136 table-fixed border-collapse text-left">
                      <thead>
                        <tr>
                          <th scope="col" className={cn(TABLE_HEAD_CELL, "w-[34%] px-3")}>{t("sedes.medalsTable.event")}</th>
                          {(["gold", "silver", "bronze"] as const).map((type) => (
                            <th key={type} scope="col" className={cn(TABLE_HEAD_CELL, "px-3")}>
                              <span className="inline-flex items-center gap-1.5">
                                <MedalDot type={type} />
                                {t(`medals.type.${type}`)}
                              </span>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-soft">
                        {medalEvents.map(([eventId, rows]) => {
                          const event = getEvent(eventId);
                          return (
                            <tr key={eventId} className="align-top">
                              <th scope="row" className="px-3 py-3 font-normal">
                                <Link href={`/resultados/${eventId}`} className="text-[15px] font-extrabold text-ink hover:underline">
                                  {event?.name}
                                </Link>
                                <span className="block text-[13px] font-semibold text-ink-soft">
                                  {event?.gender} · {event?.category}
                                </span>
                              </th>
                              {(["gold", "silver", "bronze"] as const).map((type) => (
                                <td key={type} className="px-3 py-3 text-sm text-neutral-900">
                                  {rows
                                    .filter((medal) => medal.type === type)
                                    .map((medal) => getDelegation(medal.delegationId)?.name)
                                    .join(", ") || "—"}
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </ScrollRegion>
                </div>
              );
            }}
          />
        </section>

        {others.length > 0 && (
          <section aria-labelledby="sede-otras" className="flex flex-col gap-4">
            <h2 id="sede-otras" className="text-2xl leading-7.5 font-black text-neutral-900">
              {t("sedes.others")}
            </h2>
            <ul className="grid list-none grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((other) => (
                <li key={other.slug}>
                  <SedeCard sede={other} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </Container>
    </>
  );
};
