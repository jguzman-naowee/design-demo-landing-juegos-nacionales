import Link from "next/link";
import { getT } from "@/i18n/server";
import { getAthlete, getDelegation } from "@/modules/competition/queries";
import type { RankingEntry } from "@/modules/competition/types";
import { Flag } from "./Flag";
import { Medal, MEDAL_BY_POSITION } from "./Medal";

// Orden visual del podio: plata, oro, bronce. La lista sigue en orden de lectura.
const ORDER = [2, 1, 3];

/** Los tres primeros de una prueba. El oro va al centro y más alto. */
export const Podium = async ({ entries }: { entries: RankingEntry[] }) => {
  const t = await getT();
  const top = ORDER.map((p) => entries.find((e) => e.position === p)).filter(
    (e): e is RankingEntry => Boolean(e),
  );
  if (top.length < 3) return null;

  return (
    <ol className="mx-auto grid max-w-3xl grid-cols-3 items-end gap-1 sm:gap-2">
      {top.map((entry) => {
        const medal = MEDAL_BY_POSITION[entry.position];
        const delegation = getDelegation(entry.delegationId);
        return (
          <li
            key={entry.athleteId}
            className="flex flex-col items-center gap-2.5 px-3 pb-2 text-center"
          >
            <Medal
              type={medal}
              variant="podium"
              size={entry.position === 1 ? 128 : 104}
              label={`${t("competition.position", { position: entry.position })} · ${t(`competition.medalName.${medal}`)}`}
            />
            {/* Nombre y delegación juntos; las dos líneas reservadas quedan arriba del nombre para que las filas no se desalineen. */}
            <div className="flex flex-col items-center gap-1">
              <span className="animate-name-hue flex min-h-12 items-end justify-center text-base font-extrabold text-balance sm:min-h-14 sm:text-lg">
                {getAthlete(entry.athleteId)?.name ?? entry.athleteId}
              </span>
              <span className="flex items-center gap-2 text-sm text-ink-muted">
                <Flag url={delegation?.flagUrl} width={28} />
                {delegation && (
                  <Link
                    href={`/delegaciones/${delegation.id}`}
                    className="relative after:absolute after:inset-x-0 after:-inset-y-3.5 after:content-[''] hover:underline"
                  >
                    {delegation.name}
                  </Link>
                )}
              </span>
            </div>
            {entry.mark && (
              <span className="text-lg font-extrabold text-brand-primary tabular-nums">
                {entry.mark}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
};
