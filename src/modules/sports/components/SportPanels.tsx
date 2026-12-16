import { MOSTRAR } from "@/config/pendientes";
import Link from "next/link";
import type { ReactNode } from "react";
import { RichText } from "@/components/UX-UI/RichText";
import type { EntityEditorial } from "@/content/types";
import { getLocale, getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { buildMedalTable } from "@/modules/competition/medals";
import type { Etapa } from "@/modules/competition/etapa";
import { datosDe } from "@/modules/competition/porEtapa";
import {
  getAthlete, getDelegation, getEvent, getVenue, listEvents, listSessions, registrationsOfEvent, type SessionFilter,
} from "@/modules/competition/queries";
import { genderSlugOf } from "@/modules/competition/selectors";
import type { RankingEntry, Session } from "@/modules/competition/types";
import { VENUES } from "@/modules/sedes/data";
import { sedesOfSport } from "@/modules/sedes/sports";
import { EmptyState } from "@/shared/components/EmptyState";
import { longDayLabel } from "@/shared/components/competition/buildDayStrip";
import { Flag } from "@/shared/components/competition/Flag";
import { MedalChips } from "@/shared/components/competition/MedalChips";
import { SessionStatusPill } from "@/shared/components/competition/SessionStatusPill";
import { EscenarioCard } from "@/modules/sedes/components/EscenarioCard";

/** Tarjeta blanca de la ficha. El título se conserva siempre; con `isEmpty` solo cambia el cuerpo. */
export const Panel = ({
  id, title, isEmpty, emptyMessage, className, children,
}: {
  id?: string;
  title: string;
  isEmpty?: boolean;
  emptyMessage?: string;
  className?: string;
  children?: ReactNode;
}) => (
  <section id={id} aria-labelledby={`${id ?? title}-title`} className={cn("flex scroll-mt-24 flex-col gap-3", className)}>
    <h2 id={`${id ?? title}-title`} className="pl-1 text-xl leading-7 font-extrabold text-ink">{title}</h2>
    <div className={cn("flex flex-1 flex-col gap-4 rounded-[22px] bg-surface p-6", isEmpty && "p-3 sm:p-6")}>
      {isEmpty ? <EmptyState message={emptyMessage} className="py-3 sm:py-12" /> : children}
    </div>
  </section>
);

const top3 = (entries: RankingEntry[]) =>
  [1, 2, 3].flatMap((position) => entries.find((entry) => entry.position === position) ?? []);

/** La sesión que importa ahora: la que está en juego, si no la próxima, si no la última. */
const pickSession = (sessions: Session[]) =>
  sessions.find((s) => s.status === "live") ??
  sessions.find((s) => s.status === "scheduled") ??
  sessions[sessions.length - 1];

/** Firma de lo que `NowCard` muestra en una etapa: igual firma, mismo HTML (`PorEtapa`). */
export const nowKey = (filter: SessionFilter, etapa: Etapa) => {
  const { listSessions: sessionsOf, getResult } = datosDe(etapa);
  const session = pickSession(sessionsOf(filter));
  return JSON.stringify([session, session && getResult(session.id)]);
};

/** Lo que se juega ahora dentro de una ficha; `filter` dice cuál (deporte, delegación o escenario). */
export const NowCard = async ({
  filter, title, className, etapa,
}: { filter: SessionFilter; title?: string; className?: string; etapa?: Etapa }) => {
  const t = await getT();
  const locale = await getLocale();
  const heading = title ?? t("sportPage.now");
  const { listSessions: sessionsOf, getResult } = datosDe(etapa);
  const session = pickSession(sessionsOf(filter));
  if (!session) {
    return <Panel title={heading} isEmpty emptyMessage={t("sportPage.nowEmpty")} className={className} />;
  }
  const event = getEvent(session.eventId);
  const result = getResult(session.id);
  const label = t(session.status === "live" ? "sportPage.nowLive" : session.status === "scheduled" ? "sportPage.nowNext" : "sportPage.nowLast");

  return (
    <Panel title={heading} className={className}>
      <div>
        <div className="flex items-start justify-between gap-3">
          <Link href={`/resultados/${session.eventId}`} className="relative after:absolute after:inset-x-0 after:-inset-y-3 after:content-[''] text-lg font-extrabold text-ink hover:underline">
            {event?.name}
          </Link>
          <SessionStatusPill status={session.status} />
          <span className="sr-only">{label}</span>
        </div>
        <dl className="mt-2 flex flex-col text-sm">
          {([
            [t("sportPage.nowRound"), session.round],
            [
              t("competition.venue"),
              <Link key="venue" href={`/escenarios/${session.venueId}`} className="relative after:absolute after:inset-x-0 after:-inset-y-3 after:content-[''] hover:underline">
                {getVenue(session.venueId)?.name}
              </Link>,
            ],
            [t("sportPage.nowDay"), longDayLabel(locale, session.day)],
          ] as [string, ReactNode][]).map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-3 border-t border-border py-2.5 last:border-b">
              <dt className="text-neutral-600">{k}</dt>
              <dd className="text-right font-semibold text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      {result?.kind === "ranking" && (
        <ol className="flex flex-col text-sm [&>li:nth-child(even)]:bg-surface-soft">
          {top3(result.entries).map((entry) => (
            <li key={entry.athleteId} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
              <b className="w-4 tabular-nums">{entry.position}</b>
              <Flag url={getDelegation(entry.delegationId)?.flagUrl} width={28} />
              <span className="min-w-0 flex-1 font-bold">
                <Link href={`/deportistas/${entry.athleteId}`} className="relative after:absolute after:inset-x-0 after:-inset-y-3 after:content-[''] hover:underline">
                  {getAthlete(entry.athleteId)?.name ?? entry.athleteId}
                </Link>
                <Link href={`/delegaciones/${entry.delegationId}`} className="relative after:absolute after:inset-x-0 after:-inset-y-3 after:content-[''] block text-xs font-normal text-neutral-600 hover:underline">
                  {getDelegation(entry.delegationId)?.name}
                </Link>
              </span>
              {entry.mark && <b className="tabular-nums">{entry.mark}</b>}
            </li>
          ))}
        </ol>
      )}
      {result?.kind === "match" && (
        <p className="border-t border-border pt-2 text-sm font-bold">
          {getDelegation(result.home.delegationId)?.name} {result.home.score} – {result.away.score} {getDelegation(result.away.delegationId)?.name}
        </p>
      )}
    </Panel>
  );
};

const medalRows = (sportId: string, etapa?: Etapa) =>
  buildMedalTable(sportId, datosDe(etapa).medals).filter((row) => row.total > 0).slice(0, 5);

/** Firma de lo que `SportMedals` muestra en una etapa. */
export const medalsKey = (sportId: string, etapa: Etapa) => JSON.stringify(medalRows(sportId, etapa));

export const SportMedals = async ({ sportId, className, etapa }: { sportId: string; className?: string; etapa?: Etapa }) => {
  const t = await getT();
  const rows = medalRows(sportId, etapa);
  return (
    <Panel id="medallero" title={t("sportPage.medalsTitle")} isEmpty={rows.length === 0} emptyMessage={t("entity.sport.medalsEmpty")} className={className}>
      <ul className="flex flex-col">
        {rows.map((row) => (
          <li key={row.delegationId} className="flex min-h-11 flex-wrap items-center justify-between gap-2 border-t border-border py-1.5 first:border-t-0">
            <Link href={`/delegaciones/${row.delegationId}`} className="relative after:absolute after:inset-x-0 after:-inset-y-3 after:content-[''] text-sm font-semibold text-ink hover:underline">
              {getDelegation(row.delegationId)?.name ?? row.delegationId}
            </Link>
            <span className="flex gap-1.5"><MedalChips count={row} /></span>
          </li>
        ))}
      </ul>
    </Panel>
  );
};

/** Modalidades del deporte y, bajo cada una, sus pruebas con las ramas en que se disputan. */
export const SportModalities = async ({ sportId, className }: { sportId: string; className?: string }) => {
  const t = await getT();
  const modalities = new Map<string, Map<string, Set<string>>>();
  for (const event of listEvents({ sportId })) {
    const events = modalities.get(event.modality) ?? new Map<string, Set<string>>();
    const genders = events.get(event.name) ?? new Set<string>();
    genders.add(t(`competition.gender.${genderSlugOf(event.gender)}`));
    modalities.set(event.modality, events.set(event.name, genders));
  }
  return (
    <Panel
      id="modalidades"
      title={t("sportPage.modalitiesTitle")}
      isEmpty={modalities.size === 0}
      emptyMessage={t("entity.sport.eventsEmpty")}
      className={className}
    >
      {[...modalities].map(([modality, events]) => (
        <div key={modality}>
          <h3 className="mb-1 text-sm font-extrabold text-ink">{modality}</h3>
          <ul className="flex flex-col">
            {[...events].map(([name, genders]) => (
              <li key={name} className="flex min-h-11 flex-wrap items-center justify-between gap-2 border-t border-border py-1.5 first:border-t-0">
                <span className="text-sm font-semibold text-ink">{name}</span>
                <span className="text-xs text-neutral-600">{[...genders].join(" · ")}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Panel>
  );
};

export const SportRules = async ({ editorial, className }: { editorial: EntityEditorial | null; className?: string }) => {
  const t = await getT();
  const system = MOSTRAR.sportReview ? editorial?.competitionSystem : undefined;
  const rules = MOSTRAR.sportReview ? editorial?.rulesSummary : undefined;
  return (
    <Panel id="reglas" title={t("sportPage.rulesTitle")} isEmpty={!system && !rules} emptyMessage={t("entity.sport.systemEmpty")} className={className}>
      {system && (
        <div>
          <h3 className="mb-1 text-sm font-extrabold text-ink">{t("entity.sport.system")}</h3>
          <RichText value={system} />
        </div>
      )}
      {rules && (
        <div>
          <h3 className="mb-1 text-sm font-extrabold text-ink">{t("entity.sport.rules")}</h3>
          <RichText value={rules} />
        </div>
      )}
    </Panel>
  );
};

/** Escenarios donde hay sesiones del deporte. Con uno solo, la tarjeta va horizontal a todo el ancho. */
export const SportSedes = async ({ sportId, className }: { sportId: string; className?: string }) => {
  const t = await getT();
  // Sin sede en el manual (Hapkido, Porrismo) no se listan escenarios de relleno.
  const venues = sedesOfSport(sportId).length === 0
    ? []
    : [...new Set(listSessions({ sportId }).map((s) => s.venueId))].flatMap((id) => getVenue(id) ?? []);
  const single = venues.length === 1;
  const sedes = sedesOfSport(sportId);
  return (
    <section id="sedes" aria-labelledby="sedes-title" className={cn("flex scroll-mt-24 flex-col gap-3", className)}>
      <h2 id="sedes-title" className="pl-1 text-xl font-extrabold text-ink">{t("sportPage.venuesTitle")}</h2>
      {sedes.length === 0 ? (
        <EmptyState message={t("entity.sport.venuesEmpty")} />
      ) : (
        // La sede sale de los manuales y existe antes de competir; los escenarios, de la programación.
        <ul className="flex list-none flex-wrap gap-2">
          {sedes.map((sede) => (
            <li key={sede.slug}>
              <Link
                href={`/sedes/${sede.slug}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-semibold text-ink hover:border-brand-primary"
              >
                {sede.name}
                {MOSTRAR.venueLevel && <span className="text-xs font-normal text-neutral-600">{t(`venues.levelOne.${sede.level}`)}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {venues.length > 0 && (
        <ul data-etapa-oculta="sin-contenido" className={cn("grid grid-cols-1 gap-4", !single && "sm:grid-cols-2")}>
          {venues.map((venue) => (
            <li key={venue.id}>
              <EscenarioCard
                venue={venue}
                city={VENUES.find((v) => v.slug === (venue.sedeId ?? "bogota-dc"))?.name ?? ""}
                horizontal={single}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

/** Delegaciones inscritas en el deporte (intención de participación): existen antes de competir. */
export const SportDelegations = async ({ sportId, className }: { sportId: string; className?: string }) => {
  const t = await getT();
  const ids = new Set(listEvents({ sportId }).flatMap((e) => registrationsOfEvent(e.id)).map((r) => r.delegationId));
  const delegations = [...ids].flatMap((id) => getDelegation(id) ?? []).sort((a, b) => a.name.localeCompare(b.name, "es"));
  return (
    <Panel
      id="delegaciones"
      title={t("sportPage.delegationsTitle")}
      isEmpty={delegations.length === 0}
      emptyMessage={t("sportPage.delegationsEmpty")}
      className={className}
    >
      <ul className="flex list-none flex-col">
        {delegations.map((d) => (
          <li key={d.id} className="flex min-h-11 items-center gap-3 border-t border-border py-1.5 first:border-t-0">
            <Flag url={d.flagUrl} width={28} />
            <Link href={`/delegaciones/${d.id}`} className="text-sm font-semibold text-ink hover:underline">{d.name}</Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
};
