"use client";

import { useT } from "@/i18n/LocaleProvider";
import type { SessionCard } from "@/modules/competition/calendarModel";
import { genderSlugOf } from "@/modules/competition/selectors";
import { ResultDetail } from "./ResultDetail";
import { SessionRow } from "./SessionRow";
import { SessionStatusLabel } from "./SessionStatusPill";

/** Una sesión lista para pintar: misma fila en el calendario y en cada deporte. */
export const SessionItem = ({ session }: { session: SessionCard }) => {
  const t = useT();
  const isFinal = session.round === "Final";

  return (
    <SessionRow
      event={session.event}
      category={session.category}
      gender={session.gender}
      genderLabel={t(`competition.gender.${genderSlugOf(session.gender)}`)}
      finalLabel={isFinal ? session.round : undefined}
      meta={isFinal ? session.venue : `${session.round} · ${session.venue}`}
      status={<SessionStatusLabel status={session.status} />}
      href={`/resultados/${session.eventId}`}
      hrefLabel={t("event.viewFull")}
    >
      {session.result && (
        <div className="p-2 sm:p-4">
          <ResultDetail result={session.result} medals={session.medals} />
        </div>
      )}
    </SessionRow>
  );
};
