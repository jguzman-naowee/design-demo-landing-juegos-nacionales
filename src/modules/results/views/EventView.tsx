import Link from "next/link";
import { Container } from "@/components/UX-UI/Container";
import { SportIcon } from "@/components/UX-UI/SportIcon/SportIcon";
import { EmptyState } from "@/shared/components/EmptyState";
import { Flag } from "@/shared/components/competition/Flag";
import { Podium } from "@/shared/components/competition/Podium";
import { ResultDetail } from "@/shared/components/competition/ResultDetail";
import { longDayLabel } from "@/shared/components/competition/buildDayStrip";
import { SessionStatusPill } from "@/shared/components/competition/SessionStatusPill";
import { getLocale, getT } from "@/i18n/server";
import {
  getAthlete, getDelegation, getResult, getSport, getVenue, listSessions, registrationsOfEvent,
} from "@/modules/competition/queries";
import type { CompetitionEvent } from "@/modules/competition/types";

/**
 * Una prueba: sus rondas con hora, escenario y estado; el podio cuando la final
 * ya terminó, y los inscritos mientras no hay resultado. Sin resultado no hay
 * podio ni cifras: solo la prueba y «El resultado se publica al terminar».
 */
export const EventView = async ({ event }: { event: CompetitionEvent }) => {
  const t = await getT();
  const locale = await getLocale();
  const sport = getSport(event.sportId)!;
  // De lo más reciente a lo más antiguo: la final primero (DC-027).
  const sessions = listSessions({ eventId: event.id }).reverse();
  const registrations = registrationsOfEvent(event.id);

  return (
    <>
      <Container className="pt-16 pb-6 md:pt-24">
        <Link href={`/calendario/${sport.id}`} className="inline-flex items-center gap-2 text-sm font-bold text-brand-primary hover:underline">
          <SportIcon name={sport.name} className="size-5" />
          {sport.name}
        </Link>
        <h1 className="mt-3 text-display-xs text-neutral-900">{event.name}</h1>
        <p className="mt-1 text-sm text-ink-muted">
          {event.category} · {event.gender}
        </p>
      </Container>

      <section className="pb-20">
        <Container className="flex flex-col gap-10 [&>*+*]:border-t [&>*+*]:border-border [&>*+*]:pt-10">
          {sessions.length === 0 ? (
            <EmptyState message={t("sports.noEvents")} />
          ) : (
            sessions.map((session) => {
              const result = getResult(session.id);
              const podium = event.awardsMedals && result?.kind === "ranking" && !result.provisional && session.round === "Final";
              return (
                <article key={session.id} className="flex flex-col gap-10">
                  <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                    <div className="min-w-0">
                      <h2 className="text-2xl font-extrabold text-ink">{session.round}</h2>
                      {/* La fecha manda; día y escenario van como apoyo, bajo el nombre (DC-044). */}
                      <p className="mt-1 text-lg font-bold text-ink-soft">{longDayLabel(locale, session.day)}</p>
                      <p className="text-sm text-ink-muted">
                        {t("competition.day", { day: session.day })} · {getVenue(session.venueId)?.name}
                      </p>
                    </div>
                    <SessionStatusPill status={session.status} />
                  </header>
                  {result && (
                    <div className="flex flex-col gap-10 [&>*+*]:border-t [&>*+*]:border-border [&>*+*]:pt-10">
                      {podium && <Podium entries={result.entries} />}
                      <ResultDetail result={result} medals={podium} />
                    </div>
                  )}
                </article>
              );
            })
          )}

          {registrations.length > 0 && (
            <div>
              <h2 className="mb-3 text-base font-extrabold text-ink">{t("event.registered")}</h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {registrations.map((r) => (
                  <li key={r.athleteId} className="flex items-center gap-3 rounded-lg border border-border bg-white px-3 py-2.5">
                    <Flag url={getDelegation(r.delegationId)?.flagUrl} width={32} />
                    <span className="min-w-0 flex-1 text-sm">
                      <span className="block font-bold text-ink">{getAthlete(r.athleteId)?.name ?? r.athleteId}</span>
                      <span className="block text-xs text-ink-muted">{getDelegation(r.delegationId)?.name}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Container>
      </section>
    </>
  );
};
