import { PagedList } from "@/shared/components/PagedList";
import Link from "next/link";
import { Container } from "@/components/UX-UI/Container";
import { StickyBar } from "@/components/UX-UI/StickyBar";
import { crumb, routeHref } from "@/config/routes";
import { EmptyState } from "@/shared/components/EmptyState";
import { ScrollRegion } from "@/shared/components/competition/ScrollRegion";
import { PageHero } from "@/shared/components/PageHero";
import { Flag } from "@/shared/components/competition/Flag";
import { Podium } from "@/shared/components/competition/Podium";
import { getLocale, getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { calendarLeaf } from "@/shared/components/competition/buildDayStrip";
import { resolveResult } from "@/modules/competition/calendarModel";
import {
  competition,
  getAthlete,
  getDelegation,
  getSport,
  listSessions,
  registrationsOfEvent,
  standingsOf,
} from "@/modules/competition/queries";
import type { Etapa } from "@/modules/competition/etapa";
import { datosDe } from "@/modules/competition/porEtapa";
import { firmaDeEvento, firmaDeSesion } from "@/modules/results/signature";
import { PorEtapa } from "@/shared/components/etapa/PorEtapa";
import { SessionStatusPill } from "@/shared/components/competition/SessionStatusPill";
import { StandingsTable } from "@/modules/competition/components/StandingsTable";
import { matchHref } from "@/modules/results/links";
import type { CompetitionEvent } from "@/modules/competition/types";
import { publicPath } from "@/lib/publicPath";
import { RoundHeader } from "@/modules/results/components/RoundHeader";
import { RoundResults } from "@/modules/results/components/RoundResults";

/** Rivales de un partido por jugar, con la forma de un resultado sin marcador. */
const fixtureOf = ([home, away]: [string, string]) => {
  const side = (id: string) => ({
    delegationId: id,
    name: getDelegation(id)?.name ?? id,
    flagUrl: getDelegation(id)?.flagUrl,
  });
  return { kind: "match" as const, home: side(home), away: side(away) };
};

/** Podio de la final oficial y posiciones del grupo: lo único de la cabecera que cambia con la etapa. */
const Summary = async ({ event, etapa }: { event: CompetitionEvent; etapa: Etapa }) => {
  const t = await getT();
  const { getResult, listSessions: sessionsOf } = datosDe(etapa);
  // De lo más reciente a lo más antiguo: la final primero (DC-027).
  const sessions = [...sessionsOf({ eventId: event.id })].reverse();
  const finalSession = sessions.find((session) => session.round === "Final");
  const finalResult = finalSession ? getResult(finalSession.id) : undefined;
  const officialFinal = finalResult?.kind === "ranking" && !finalResult.provisional ? finalResult : null;
  const standings = standingsOf(event.id, etapa);

  return (
    <Container className="flex flex-col gap-10 pt-10 pb-10 md:pt-14 [&>*+*]:border-t [&>*+*]:border-border [&>*+*]:pt-10">
      {officialFinal && (
        <section aria-labelledby="event-podium">
          <h2 id="event-podium" className="mb-6 text-2xl font-extrabold text-ink">
            {t("event.podium")}
          </h2>
          <Podium entries={officialFinal.entries} />
        </section>
      )}
      {standings.length > 0 && (
        <section aria-labelledby="event-standings">
          <h2 id="event-standings" className="text-2xl font-extrabold text-ink">
            {t("event.standings")}
          </h2>
          <p className="mt-1 mb-6 text-sm text-neutral-600">{t("event.standingsNote")}</p>
          <StandingsTable rows={standings} linkDelegations />
        </section>
      )}
      {sessions.length === 0 && <EmptyState message={t("sports.noEvents")} />}
    </Container>
  );
};

/** Resultado de una ronda, o sus rivales por jugar; el cruce sin rivales dice que está por definir. */
const RoundOutcome = async ({ event, sessionId, etapa }: { event: CompetitionEvent; sessionId: string; etapa: Etapa }) => {
  const t = await getT();
  const { getResult, listSessions: sessionsOf } = datosDe(etapa);
  const session = sessionsOf({ eventId: event.id }).find((s) => s.id === sessionId)!;
  const result = getResult(session.id);
  const podium =
    event.awardsMedals && result?.kind === "ranking" && !result.provisional && session.round === "Final";
  // Sin los dos rivales definidos no hay detalle de partido que enlazar.
  const rivalsKnown = !!(session.sides?.[0] && session.sides?.[1]);
  const awaitingRivals = getSport(event.sportId)?.kind === "team" && !session.sides;
  const detailsLabel =
    rivalsKnown && session.sides
      ? t("event.viewMatchOf", {
          home: getDelegation(session.sides[0])?.name ?? session.sides[0],
          away: getDelegation(session.sides[1])?.name ?? session.sides[1],
        })
      : undefined;

  return (
    <>
      {(result || (rivalsKnown && session.sides)) && (
        <RoundResults
          round={session.round}
          result={result ? resolveResult(competition, result) : fixtureOf(session.sides!)}
          medals={podium}
          detailsHref={rivalsKnown ? matchHref(session) : undefined}
          detailsLabel={detailsLabel}
        />
      )}
      {awaitingRivals && (
        <p className="border-t border-border-soft px-4 py-5 text-sm font-semibold text-neutral-600 md:px-8">
          {t("match.rivalPending")}
        </p>
      )}
    </>
  );
};

const PlanillaLink = async ({ sessionId, etapa }: { sessionId: string; etapa: Etapa }) => {
  const t = await getT();
  const planilla = datosDe(etapa).getResult(sessionId)?.planilla;
  if (!planilla) return null;
  return (
    <a
      href={publicPath(planilla.url)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${t("event.planilla")}: ${planilla.nombre} (${t("sportsHub.newTab")})`}
      className="inline-flex min-h-11 w-fit items-center rounded-full border border-border-field px-4 py-2 text-sm font-bold text-ink-soft hover:border-brand-primary hover:text-brand-primary"
    >
      {t("event.planilla")}
    </a>
  );
};

/**
 * Una prueba: arriba el podio, si la final ya terminó; luego sus rondas con hora,
 * escenario y estado, y los inscritos. Sin resultado no hay podio ni cifras.
 */
export const EventView = async ({ event }: { event: CompetitionEvent }) => {
  const t = await getT();
  const locale = await getLocale();
  const sport = getSport(event.sportId)!;
  // De lo más reciente a lo más antiguo: la final primero (DC-027).
  const rounds = listSessions({ eventId: event.id });
  const sessions = [...rounds].reverse();
  const registrations = registrationsOfEvent(event.id);

  return (
    <>
      <PageHero
        crumbs={[
          crumb(t, "home", "nav.home"),
          crumb(t, "sports"),
          { label: sport.name, href: `/deportes/${sport.id}#calendario` },
          { label: event.name },
        ]}
        title={sport.name}
        titleLight={event.name}
        description={`${event.category} · ${event.gender}`}
      />

      <section className="pb-8">
        {sessions.length > 1 && (
          <StickyBar className="z-30 border-b border-border bg-surface">
            <Container className="py-3">
              {/* Una fila con scroll y snap en móvil; desde `md` pasan a varias filas. */}
              <ScrollRegion
                label={t("event.roundsScroll")}
                scrollerClassName="no-scrollbar snap-x snap-proximity md:snap-none"
                className="md:overflow-visible"
              >
              <nav
                aria-label={t("event.rounds")}
                className="flex w-max items-center gap-2 md:w-auto md:flex-wrap"
              >
                {sessions.map((session) => (
                  <a
                    key={session.id}
                    href={`#ronda-${session.id}`}
                    className="inline-flex min-h-11 shrink-0 snap-start items-center rounded-full border border-border-field px-4 text-sm font-bold whitespace-nowrap text-ink-soft hover:border-brand-primary hover:text-brand-primary"
                  >
                    {session.round}
                    {/* La fecha solo va en rondas que repiten nombre (varios «Grupos»); Final o Tercer puesto son únicas. */}
                    {sessions.filter((other) => other.round === session.round)
                      .length > 1 && (
                      <span className="ml-1.5 font-semibold text-neutral-600 capitalize">
                        {" · "}
                        {(() => {
                          const leaf = calendarLeaf(locale, session.day);
                          return `${leaf.month.toLowerCase()} ${leaf.day}`;
                        })()}
                      </span>
                    )}
                  </a>
                ))}
              </nav>
              </ScrollRegion>
            </Container>
          </StickyBar>
        )}
        <PorEtapa
          clave={(etapa) => firmaDeEvento(event.id, etapa)}
          vista={(etapa) => <Summary event={event} etapa={etapa} />}
        />

        {/* Cebra a ancho completo: cada ronda con su resultado en una franja propia. */}
        <div>
          {sessions.map((session, index) => (
            <article
              key={session.id}
              id={`ronda-${session.id}`}
              className={cn("scroll-mt-24 py-10 md:py-12", index % 2 === 0 && "bg-surface-zebra")}
            >
              <Container className="flex flex-col gap-4">
                <RoundHeader
                  session={session}
                  rounds={rounds}
                  statusSlot={
                    <PorEtapa
                      clave={(etapa) => firmaDeSesion(session.id, etapa)}
                      vista={(etapa) => (
                        <SessionStatusPill status={datosDe(etapa).sessions.find((s) => s.id === session.id)!.status} />
                      )}
                    />
                  }
                >
                  <PorEtapa
                    clave={(etapa) => firmaDeSesion(session.id, etapa)}
                    vista={(etapa) => <RoundOutcome event={event} sessionId={session.id} etapa={etapa} />}
                  />
                </RoundHeader>
                <PorEtapa
                  clave={(etapa) => (datosDe(etapa).getResult(session.id)?.planilla ? firmaDeSesion(session.id, etapa) : "-")}
                  vista={(etapa) => <PlanillaLink sessionId={session.id} etapa={etapa} />}
                />
              </Container>
            </article>
          ))}
        </div>

        {registrations.length > 0 && (
          <>
            <div aria-hidden className="border-t border-border" />
            <Container className="pt-10">
              <div>
                <h2 className="mb-3 font-display text-2xl leading-tight font-extrabold text-ink">
                  {t("event.registered")}
                </h2>
                <PagedList
                  label={t("event.registeredPager")}
                  className="grid gap-2 sm:grid-cols-2"
                  items={registrations.map((r) => (
                    <li
                      key={r.athleteId}
                      className="flex items-center gap-3 rounded-lg border border-border bg-white px-3 py-2.5"
                    >
                      <Flag
                        url={getDelegation(r.delegationId)?.flagUrl}
                        width={32}
                      />
                      <span className="min-w-0 flex-1 text-sm">
                        <span className="block font-bold text-ink">
                          {getAthlete(r.athleteId) ? (
                            <Link
                              href={`${routeHref("athletes")}/${r.athleteId}`}
                              className="relative after:absolute after:inset-x-0 after:-inset-y-3.5 after:content-[''] hover:underline"
                            >
                              {getAthlete(r.athleteId)?.name}
                            </Link>
                          ) : (
                            r.athleteId
                          )}
                        </span>
                        <Link
                          href={`/delegaciones/${r.delegationId}`}
                          className="relative block text-xs text-ink-muted after:absolute after:inset-x-0 after:-inset-y-3.5 after:content-[''] hover:underline"
                        >
                          {getDelegation(r.delegationId)?.name}
                        </Link>
                      </span>
                    </li>
                  ))}
                />
              </div>
            </Container>
          </>
        )}
      </section>
    </>
  );
};
