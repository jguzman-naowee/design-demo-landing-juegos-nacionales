import { cn } from "@/lib/utils";
import { DelegationFlag } from "@/modules/competition/components/DelegationFlag";
import type { MedalType } from "@/modules/competition/types";
import type { MedalRow } from "./MedalTable";
import { CountUp } from "./CountUp";
import { MedalCounts, PodiumMedal } from "./MedalIcon";

/** Orden de pantalla del podio: segundo, primero, tercero. */
const ORDER = [1, 0, 2] as const;
const METAL: MedalType[] = ["gold", "silver", "bronze"];

/**
 * Podio de las tres delegaciones con más medallas. La del centro, la primera,
 * es la más grande. Todas se alinean por abajo para que las píldoras de medallas
 * queden en la misma línea.
 */
export const MedalPodium = ({
  rows,
  labels,
  medalsSuffix,
}: {
  rows: MedalRow[];
  labels: Record<MedalType, string>;
  /** «medallas» o «medalla», según el total: el número va delante, contando. */
  medalsSuffix: (total: number) => string;
}) => (
  <ol className="mx-auto mt-6 flex max-w-3xl list-none items-end justify-center gap-3 sm:gap-6">
    {ORDER.map((position) => {
      const row = rows[position];
      if (!row) return null;
      const first = position === 0;
      // Primero la de oro, luego la de plata y al final la de bronce. Los textos
      // entran justo después de su medalla.
      const delay = position * 350;

      return (
        <li
          key={row.slug}
          className={cn(
            "flex min-w-0 flex-1 flex-col items-center text-center",
            first ? "basis-5/12" : "basis-1/3",
          )}
        >
          <PodiumMedal
            type={METAL[position]}
            width={first ? 280 : 200}
            className={cn(
              "animate-medal-in",
              first ? "w-28 sm:w-44" : "w-20 sm:w-32",
            )}
            style={{ animationDelay: `${delay}ms` }}
          />
          <div
            className="animate-fade-up flex flex-col items-center"
            style={{ animationDelay: `${delay + 450}ms` }}
          >
            <p
              className={cn(
                "mt-2 flex items-center justify-center gap-2 font-display font-bold text-neutral-900",
                first ? "text-base sm:text-lg" : "text-sm sm:text-base",
              )}
            >
              <DelegationFlag delegation={row} className="w-6 sm:w-7" />
              <span className="min-w-0 text-left text-balance">{row.name}</span>
            </p>
            <MedalCounts
              gold={row.gold}
              silver={row.silver}
              bronze={row.bronze}
              labels={labels}
              size={first ? "md" : "sm"}
              countDelay={delay + 600}
              className="mt-2 max-w-full"
            />
            <p className="mt-1.5 text-xs text-neutral-600">
              <CountUp value={row.total} delay={delay + 600} />{" "}
              {medalsSuffix(row.total)}
            </p>
          </div>
        </li>
      );
    })}
  </ol>
);
