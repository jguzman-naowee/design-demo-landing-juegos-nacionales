import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/UX-UI/Container";
import { crumb, routeHref } from "@/config/routes";
import { getLocale, getT } from "@/i18n/server";
import { publicPath } from "@/lib/publicPath";
import { cn } from "@/lib/utils";
import { StandingsTable } from "@/modules/competition/components/StandingsTable";
import {
  getDelegation,
  getSport,
  lineupOf,
  listSessions,
  periodsOf,
  standingsOf,
} from "@/modules/competition/queries";
import { ETAPAS, type Etapa } from "@/modules/competition/etapa";
import { datosDe } from "@/modules/competition/porEtapa";
import type { CompetitionEvent, LineupPlayer, Session, SessionResult } from "@/modules/competition/types";
import { firmaDeEvento, firmaDeSesion } from "@/modules/results/signature";
import { TeamPanel } from "@/modules/results/components/TeamPanel";
import { RoundHeader } from "@/modules/results/components/RoundHeader";
import { matchHref } from "@/modules/results/links";
import { LinkPendingChevron } from "@/shared/components/LinkPendingChevron";
import { PageHero } from "@/shared/components/PageHero";
import { Flag } from "@/shared/components/competition/Flag";
import { PorEtapa } from "@/shared/components/etapa/PorEtapa";
import { SoloEn } from "@/shared/components/etapa/SoloEn";
import { SessionStatusPill } from "@/shared/components/competition/SessionStatusPill";
import { longDayLabel } from "@/shared/components/competition/buildDayStrip";

type T = Awaited<ReturnType<typeof getT>>;

const SECTION_TITLE = "font-display text-2xl leading-tight font-extrabold text-ink";
const PILL_LINK =
  "inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border-field px-4 text-sm font-bold text-ink-soft hover:border-brand-primary hover:text-brand-primary";

/** Un equipo en el marcador: bandera grande y nombre que lleva a su delegación. Sin `id`, «Por definir». */
const Side = ({ id, align, pendingLabel }: { id?: string; align: "start" | "end"; pendingLabel: string }) =>
  !id ? (
    <span
      className={cn(
        "flex min-w-0 flex-col items-center gap-3 text-center font-display text-base leading-tight font-bold text-neutral-600 sm:text-lg md:flex-row",
        align === "end" && "md:flex-row-reverse md:text-right",
        align === "start" && "md:text-left",
      )}
    >
      <span aria-hidden className="size-9 flex-none rounded-full border-2 border-dashed border-neutral-300" />
      <span className="min-w-0">{pendingLabel}</span>
    </span>
  ) : (
  <Link
    href={`${routeHref("delegations")}/${id}`}
    className={cn(
      "flex min-w-0 flex-col items-center gap-3 text-center font-display text-base leading-tight font-bold text-ink hover:underline sm:text-lg md:flex-row",
      align === "end" && "md:flex-row-reverse md:text-right",
      align === "start" && "md:text-left",
    )}
  >
    <Flag url={getDelegation(id)?.flagUrl} width={56} />
    <span className="min-w-0">{getDelegation(id)?.name ?? id}</span>
  </Link>
  );

const PlayerRow = ({ player, t }: { player: LineupPlayer; t: T }) => (
  <li className="flex min-h-12 items-center gap-3 px-3 py-2 odd:bg-surface-soft">
    <span className="flex size-8 flex-none items-center justify-center rounded-full bg-brand-primary text-xs font-extrabold text-white tabular-nums">
      <span aria-hidden>{player.number}</span>
      <span className="sr-only">{t("match.number", { n: player.number })}</span>
    </span>
    <span className="min-w-0 flex-1 text-sm font-semibold text-ink">
      {/* Solo los inscritos tienen ficha: el resto de la nómina va sin enlace. */}
      {player.athleteId ? (
        <Link href={`${routeHref("athletes")}/${player.athleteId}`} className="relative after:absolute after:inset-x-0 after:-inset-y-3 after:content-[''] hover:underline">
          {player.name}
        </Link>
      ) : (
        player.name
      )}
    </span>
    {player.position && <span className="text-right text-xs font-bold text-neutral-600">{player.position}</span>}
  </li>
);

const Lineup = ({ eventId, delegationId, t, defaultOpen }: { eventId: string; delegationId: string; t: T; defaultOpen?: boolean }) => {
  const players = lineupOf(eventId, delegationId);
  const starters = players.filter((p) => p.starter);
  const bench = players.filter((p) => !p.starter);
  const name = getDelegation(delegationId)?.name ?? delegationId;
  const groups = bench.length > 0
    ? [{ label: t("match.starters"), players: starters }, { label: t("match.bench"), players: bench }]
    : [{ label: undefined, players: starters }];

  return (
    <TeamPanel
      label={t("match.lineupOf", { team: name })}
      defaultOpen={defaultOpen}
      header={
        <>
          <Flag url={getDelegation(delegationId)?.flagUrl} width={32} />
          {name}
        </>
      }
    >
      {groups.map((group) => (
        <div key={group.label ?? "all"}>
          {group.label && (
            <p className="px-4 pt-4 pb-2 text-xs font-bold tracking-label text-neutral-600 uppercase">{group.label}</p>
          )}
          <ol className="flex flex-col">
            {group.players.map((player) => (
              <PlayerRow key={player.number} player={player} t={t} />
            ))}
          </ol>
        </div>
      ))}
    </TeamPanel>
  );
};

/** Marcador del partido: rivales (o «Por definir»), marcador, parciales y planilla en la etapa. */
const Scoreboard = async ({ event, sessionId, etapa }: { event: CompetitionEvent; sessionId: string; etapa: Etapa }) => {
  const t = await getT();
  const { getResult, listSessions: sessionsOf } = datosDe(etapa);
  const session = sessionsOf({ eventId: event.id }).find((s) => s.id === sessionId)!;
  const [home, away] = session.sides ?? [];
  const result = getResult(session.id);
  const score = result?.kind === "match" ? result : undefined;
  const periods = periodsOf(session.id, etapa);

  return (
    <section aria-labelledby="match-score" className="rounded-container border border-border-soft bg-surface p-5 md:p-8">
      <h2 id="match-score" className="sr-only">
        {t("match.score")}
      </h2>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6">
        <Side id={home} align="end" pendingLabel={t("match.sidePending")} />
        <div className="flex flex-col items-center gap-2">
          <span className="flex min-h-16 items-center justify-center rounded-control bg-surface-muted px-4 py-3 text-center font-display text-2xl font-black text-ink tabular-nums sm:px-6 sm:text-4xl md:min-h-20 md:px-8 md:text-5xl">
            {score ? (
              <>
                {score.home.score} <span className="text-neutral-400">–</span> {score.away.score}
              </>
            ) : (
              <span className="text-base font-bold text-neutral-600 sm:text-lg">{t("match.pendingScore")}</span>
            )}
          </span>
          <SessionStatusPill status={session.status} />
        </div>
        <Side id={away} align="start" pendingLabel={t("match.sidePending")} />
      </div>

      {periods.length > 0 && (
        <dl aria-label={t("match.periods")} className="mt-6 flex flex-wrap justify-center gap-2 border-t border-border-soft pt-5">
          {periods.map((period) => (
            <div key={period.n} className="flex items-center gap-2 rounded-full bg-surface-muted px-3 py-1.5 text-sm">
              <dt className="font-bold text-neutral-600">{t(`match.period.${period.kind}`, { n: period.n })}</dt>
              <dd className="font-extrabold text-ink tabular-nums">
                {period.home} – {period.away}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {score?.provisional && <p className="mt-4 text-center text-sm text-neutral-600">{t("match.liveNote")}</p>}
      {result?.planilla && (
        <div className="mt-5 flex justify-center">
          <a
            href={publicPath(result.planilla.url)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t("event.planilla")}: ${result.planilla.nombre} (${t("sportsHub.newTab")})`}
            className={PILL_LINK}
          >
            {t("event.planilla")}
          </a>
        </div>
      )}
    </section>
  );
};

const SECTION_BORDER = "border-t border-border pt-10";

/** Posiciones del grupo y demás partidos de la prueba, con el estado y los marcadores de la etapa. */
const EventContext = async ({ event, session, etapa }: { event: CompetitionEvent; session: Session; etapa: Etapa }) => {
  const t = await getT();
  const locale = await getLocale();
  const { getResult, listSessions: sessionsOf } = datosDe(etapa);
  const [home, away] = session.sides ?? [];
  const standings = standingsOf(event.id, etapa);
  const others = [...sessionsOf({ eventId: event.id })].reverse().filter((s) => s.id !== session.id);

  return (
    <>
      {standings.length > 0 && (
        <section aria-labelledby="match-standings" className={SECTION_BORDER}>
          <h2 id="match-standings" className={SECTION_TITLE}>
            {t("event.standings")}
          </h2>
          <p className="mt-1 mb-6 text-sm text-neutral-600">{t("event.standingsNote")}</p>
          <StandingsTable rows={standings} highlight={home && away ? [home, away] : []} linkDelegations />
        </section>
      )}

      {others.length > 0 && (
        <section aria-labelledby="match-others" className={SECTION_BORDER}>
          <h2 id="match-others" className={SECTION_TITLE}>
            {t("match.otherMatches")}
          </h2>
          <p className="mt-1 mb-6 text-sm text-neutral-600">
            {t(others.length === 1 ? "match.otherMatchesCount.one" : "match.otherMatchesCount.other", { count: others.length })}
          </p>
          <ul className="flex flex-col divide-y divide-border-soft overflow-hidden rounded-container border border-border-soft bg-surface">
            {others.map((other) => (
              <OtherMatch key={other.id} session={other} result={getResult(other.id)} t={t} dayLabel={longDayLabel(locale, other.day)} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
};

/**
 * Un partido: marcador con parciales, nóminas con dorsal y posición, la tabla del
 * grupo y el resto de partidos de la prueba.
 */
export const MatchView = async ({ event, session }: { event: CompetitionEvent; session: Session }) => {
  const t = await getT();
  const sport = getSport(event.sportId)!;
  const [home, away] = session.sides!;
  const rounds = listSessions({ eventId: event.id });
  // Las nóminas no cambian: se pintan una vez, y solo en las etapas en que los rivales ya se conocen.
  const withRivals = ETAPAS.filter((etapa) => datosDe(etapa).sessions.find((s) => s.id === session.id)?.sides);
  const lineups = (
    <section aria-labelledby="match-lineups" className={SECTION_BORDER}>
      <h2 id="match-lineups" className={cn(SECTION_TITLE, "mb-6")}>
        {t("match.lineups")}
      </h2>
      <div className="grid gap-6 md:grid-cols-2">
        <Lineup eventId={event.id} delegationId={home} t={t} defaultOpen />
        <Lineup eventId={event.id} delegationId={away} t={t} />
      </div>
    </section>
  );
  return (
    <>
      <PageHero
        crumbs={[
          crumb(t, "home", "nav.home"),
          crumb(t, "sports"),
          { label: sport.name, href: `/deportes/${sport.id}#calendario` },
          { label: event.name, href: `/resultados/${event.id}` },
          { label: session.round },
        ]}
        title={sport.name}
        titleLight={session.round}
        description={`${event.name} · ${event.category} · ${event.gender}`}
      />

      <section className="pt-8 pb-20 md:pt-12">
        <Container className="flex flex-col gap-10">
          <div className="flex flex-col gap-6">
            <Link href={`/resultados/${event.id}`} className={cn(PILL_LINK, "w-fit")}>
              <ChevronLeft aria-hidden className="size-4" />
              {t("match.back")}
            </Link>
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
            />
            <PorEtapa
              clave={(etapa) => firmaDeSesion(session.id, etapa)}
              vista={(etapa) => <Scoreboard event={event} sessionId={session.id} etapa={etapa} />}
            />
          </div>

          {withRivals.length === ETAPAS.length ? lineups : <SoloEn etapas={withRivals}>{lineups}</SoloEn>}

          <PorEtapa
            clave={(etapa) => firmaDeEvento(event.id, etapa)}
            vista={(etapa) => <EventContext event={event} session={session} etapa={etapa} />}
          />
        </Container>
      </section>
    </>
  );
};

// El ganador pesa más; en empate o sin marcador, los dos igual.
const weight = (own?: number, rival?: number) =>
  own === undefined || rival === undefined || own === rival
    ? "font-bold text-ink"
    : own > rival
      ? "font-extrabold text-ink"
      : "font-medium text-neutral-600";

/** Fila de otro partido de la prueba; toda la fila lleva a su detalle cuando ya hay rivales. */
const OtherMatch = ({ session, result, t, dayLabel }: { session: Session; result?: SessionResult; t: T; dayLabel: string }) => {
  const score = result?.kind === "match" ? result : undefined;
  const [home, away] = session.sides ?? [];
  const homeName = home && (getDelegation(home)?.name ?? home);
  const awayName = away && (getDelegation(away)?.name ?? away);

  // Columnas fijas en todas las filas: marcador, estado y enlace caen en el mismo eje.
  return (
    <li className="relative grid grid-cols-[minmax(0,1fr)_5.5rem_minmax(0,1fr)] items-center gap-x-2 gap-y-3 px-4 py-4 hover:bg-surface-soft md:grid-cols-[14rem_minmax(0,1fr)_6rem_minmax(0,1fr)_8.5rem_8.5rem] md:gap-x-0 md:px-6">
      <div className="col-span-3 flex flex-wrap items-center justify-between gap-2 md:col-span-1 md:block">
        <div>
          <p className="text-base font-extrabold text-brand-primary">{session.round}</p>
          <p className="text-sm text-neutral-600">{dayLabel}</p>
        </div>
        <span className="md:hidden">
          <SessionStatusPill status={session.status} />
        </span>
      </div>
      {home && away ? (
        <>
          <span className={cn("flex items-center justify-end gap-3 text-right leading-tight md:pr-3", weight(score?.home.score, score?.away.score))}>
            {homeName}
            <Flag url={getDelegation(home)?.flagUrl} width={36} />
          </span>
          <span
            className={cn(
              "justify-self-center rounded-control py-2 text-center font-display font-black tabular-nums",
              score ? "w-20 bg-surface-muted text-lg text-ink" : "w-20 border border-dashed border-neutral-300 text-base text-neutral-600",
            )}
          >
            {score ? `${score.home.score} – ${score.away.score}` : "vs"}
          </span>
          <span className={cn("flex items-center gap-3 leading-tight md:pl-3", weight(score?.away.score, score?.home.score))}>
            <Flag url={getDelegation(away)?.flagUrl} width={36} />
            {awayName}
          </span>
        </>
      ) : (
        <p className="col-span-3 text-sm text-neutral-600">{t("match.rivalPending")}</p>
      )}
      <span className="hidden md:block">
        <SessionStatusPill status={session.status} />
      </span>
      <div className="col-span-3 flex justify-center md:col-span-1 md:justify-end">
        {home && away && (
          <Link
            href={matchHref(session)}
            aria-label={t("event.viewMatchOf", { home: homeName!, away: awayName! })}
            className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-brand-primary after:absolute after:inset-0 after:content-[''] hover:underline"
          >
            {t("event.viewMatch")}
            <LinkPendingChevron />
          </Link>
        )}
      </div>
    </li>
  );
};
