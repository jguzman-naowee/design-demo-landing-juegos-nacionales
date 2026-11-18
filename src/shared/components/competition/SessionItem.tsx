import { getT } from "@/i18n/server";
import { getEvent, getResult, getVenue } from "@/modules/competition/queries";
import { genderSlugOf } from "@/modules/competition/selectors";
import type { Session } from "@/modules/competition/types";
import { ResultDetail } from "./ResultDetail";
import { SessionRow } from "./SessionRow";
import { SessionStatusLabel } from "./SessionStatusPill";

/** Una sesión lista para pintar: misma fila en el calendario y en cada deporte. */
export const SessionItem = async ({ session }: { session: Session }) => {
  const t = await getT();
  const event = getEvent(session.eventId);
  if (!event) return null;
  const result = getResult(session.id);
  const isFinal = session.round === "Final";
  const venue = getVenue(session.venueId)?.name ?? "";
  // Misma regla que el podio de la prueba: solo la final oficial reparte medallas.
  const medals = event.awardsMedals && result?.kind === "ranking" && !result.provisional && session.round === "Final";

  return (
    <SessionRow
      event={event.name}
      category={event.category}
      gender={event.gender}
      genderLabel={t(`competition.gender.${genderSlugOf(event.gender)}`)}
      finalLabel={isFinal ? session.round : undefined}
      meta={isFinal ? venue : `${session.round} · ${venue}`}
      status={<SessionStatusLabel status={session.status} />}
      href={`/resultados/${event.id}`}
      hrefLabel={t("event.viewFull")}
    >
      {result && (
        <div className="p-2 sm:p-4">
          <ResultDetail result={result} medals={medals} />
        </div>
      )}
    </SessionRow>
  );
};
