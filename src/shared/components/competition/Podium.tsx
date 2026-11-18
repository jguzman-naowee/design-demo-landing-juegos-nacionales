import { getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { getAthlete, getDelegation } from "@/modules/competition/queries";
import type { RankingEntry } from "@/modules/competition/types";
import { Flag } from "./Flag";
import { Medal, MEDAL_BY_POSITION } from "./Medal";

// Orden visual del podio: plata, oro, bronce. La lista sigue en orden de lectura.
const ORDER = [2, 1, 3];

/** Los tres primeros de una prueba. El oro va al centro y más alto. */
export const Podium = async ({ entries }: { entries: RankingEntry[] }) => {
  const t = await getT();
  const top = ORDER.map((p) => entries.find((e) => e.position === p)).filter((e): e is RankingEntry => Boolean(e));
  if (top.length < 3) return null;

  return (
    <ol className="mx-auto grid max-w-3xl grid-cols-3 items-end gap-1 sm:gap-2">
      {top.map((entry) => {
        const medal = MEDAL_BY_POSITION[entry.position];
        const delegation = getDelegation(entry.delegationId);
        return (
          <li
            key={entry.athleteId}
            className={cn(
              "flex flex-col items-center gap-2.5 px-3 text-center",
              entry.position === 1 ? "pb-4" : "pb-2",
            )}
          >
            <Medal
              type={medal}
              variant="podium"
              size={entry.position === 1 ? 112 : 88}
              label={`${t("competition.position", { position: entry.position })} · ${t(`competition.medalName.${medal}`)}`}
            />
            <span className="animate-name-hue text-base font-extrabold sm:text-lg">{getAthlete(entry.athleteId)?.name ?? entry.athleteId}</span>
            <span className="flex items-center gap-2 text-sm text-ink-muted">
              <Flag url={delegation?.flagUrl} width={28} />
              {delegation?.name}
            </span>
            {entry.mark && <span className="text-lg font-extrabold text-brand-primary tabular-nums">{entry.mark}</span>}
          </li>
        );
      })}
    </ol>
  );
};
