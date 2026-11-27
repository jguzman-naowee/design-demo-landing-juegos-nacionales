import Link from "next/link";
import { cn } from "@/lib/utils";
import { DelegationFlag } from "@/modules/competition/components/DelegationFlag";
import type { MedalType } from "@/modules/competition/types";
import type { MedalRow } from "./MedalTable";
import { CountUp } from "./CountUp";
import { MedalCounts, PodiumMedal } from "./MedalIcon";

const ORDER = [0, 1, 2] as const;
const METAL: MedalType[] = ["gold", "silver", "bronze"];

/**
 * Podio de las tres delegaciones con más medallas. Desde `sm`, escalonado: la
 * primera, al centro, es la más grande y todas se alinean por abajo. Por debajo
 * de `sm` no caben tres columnas: lista vertical 1.º, 2.º, 3.º con la medalla a la izquierda.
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
  <ol className="mx-auto mt-6 flex max-w-3xl list-none flex-col gap-3 sm:flex-row sm:items-end sm:justify-center sm:gap-6">
    {/* En el DOM va 1.º, 2.º, 3.º (orden de lectura); `sm:order` pone al segundo a la izquierda. */}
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
            "flex min-w-0 items-center gap-4 rounded-container border border-border-soft bg-surface p-3",
            "sm:flex-1 sm:flex-col sm:gap-0 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:text-center",
            first ? "sm:order-2 sm:basis-5/12" : position === 1 ? "sm:order-1 sm:basis-1/3" : "sm:order-3 sm:basis-1/3",
          )}
        >
          <PodiumMedal
            type={METAL[position]}
            width={first ? 280 : 200}
            className={cn(
              "animate-medal-in w-14 flex-none",
              first ? "sm:w-44" : "sm:w-32",
            )}
            style={{ animationDelay: `${delay}ms` }}
          />
          <div
            className="animate-fade-up flex min-w-0 flex-1 flex-col items-start sm:flex-none sm:items-center"
            style={{ animationDelay: `${delay + 450}ms` }}
          >
            <p
              className={cn(
                "flex items-center gap-2 font-display font-bold text-neutral-900 sm:mt-2 sm:justify-center",
                first ? "text-base sm:text-lg" : "text-base",
              )}
            >
              <DelegationFlag delegation={row} className="w-6 text-xs sm:w-7" />
              <Link
                href={`/delegaciones/${row.slug}`}
                className="relative min-w-0 text-left text-balance [overflow-wrap:anywhere] after:absolute after:-inset-y-3 after:inset-x-0 after:content-[''] hover:underline"
              >
                {row.name}
              </Link>
            </p>
            {/* Dos tamaños de píldora: la grande de la primera no cabe a 320 junto a la medalla. */}
            <MedalCounts
              gold={row.gold}
              silver={row.silver}
              bronze={row.bronze}
              labels={labels}
              size="sm"
              countDelay={delay + 600}
              className="mt-2 max-w-full sm:hidden"
            />
            <MedalCounts
              gold={row.gold}
              silver={row.silver}
              bronze={row.bronze}
              labels={labels}
              size={first ? "md" : "sm"}
              countDelay={delay + 600}
              className="mt-2 hidden max-w-full sm:inline-flex"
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
