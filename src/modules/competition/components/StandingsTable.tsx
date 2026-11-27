import Image from "next/image";
import Link from "next/link";
import { TABLE_HEAD_CELL } from "@/components/UX-UI/table";
import { routeHref } from "@/config/routes";
import { getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { ScrollRegion } from "@/shared/components/competition/ScrollRegion";
import { getDelegation } from "@/modules/competition/queries";
import type { StandingRow } from "@/modules/competition/types";

// En móvil quedan PJ, G, P y Dif (la diferencia desempata); PF y PC aparecen desde `sm`.
const COLUMNS = [
  { key: "played", short: "athletes.team.played", wide: false },
  { key: "won", short: "athletes.team.won", wide: false },
  { key: "lost", short: "athletes.team.lost", wide: false },
  { key: "scoreFor", short: "athletes.team.scoreFor", wide: true },
  { key: "scoreAgainst", short: "athletes.team.scoreAgainst", wide: true },
  { key: "diff", short: "athletes.team.diff", wide: false },
] as const;

const WIDE = "max-sm:hidden";

/** Tabla de posiciones de la fase de grupos; `highlight` resalta las delegaciones propias. */
export const StandingsTable = async ({
  rows,
  highlight = [],
  linkDelegations = false,
}: {
  rows: StandingRow[];
  highlight?: string[];
  linkDelegations?: boolean;
}) => {
  const t = await getT();
  return (
    <ScrollRegion label={t("athletes.team.standings")}>
      <table className="w-full text-sm sm:min-w-[32rem]">
        <thead>
          <tr>
            <th scope="col" className={cn(TABLE_HEAD_CELL, "w-10 px-2")}>
              #
            </th>
            <th scope="col" className={cn(TABLE_HEAD_CELL, "px-2")}>
              {t("athletes.team.team")}
            </th>
            {COLUMNS.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(TABLE_HEAD_CELL, "w-11 px-1 text-center sm:w-14", column.wide && WIDE)}
              >
                <abbr title={t(`${column.short}.full`)} className="no-underline">
                  {t(column.short)}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const name = getDelegation(row.delegationId)?.name ?? row.delegationId;
            const own = highlight.includes(row.delegationId);
            const values = {
              played: row.played,
              won: row.won,
              lost: row.lost,
              scoreFor: row.scoreFor,
              scoreAgainst: row.scoreAgainst,
              diff: row.scoreFor - row.scoreAgainst,
            };
            return (
              <tr
                key={row.delegationId}
                aria-current={own ? "true" : undefined}
                className={cn("border-t border-border-soft", own && "bg-green-500/10 font-semibold")}
              >
                <td className="px-2 py-2.5">
                  <span className="flex size-7 items-center justify-center rounded-full bg-surface-muted text-xs font-semibold text-neutral-900">
                    {index + 1}
                  </span>
                </td>
                <td className="py-2.5 pr-2 pl-1 text-neutral-900 sm:pr-3 sm:pl-2">
                  <span className="flex items-center gap-2.5">
                    <Image
                      src={`/images/delegaciones/${row.delegationId}.png`}
                      alt=""
                      width={28}
                      height={18}
                      className="h-[18px] w-7 flex-none rounded-[3px] border border-border-soft object-cover"
                    />
                    {linkDelegations ? (
                      <Link href={`${routeHref("delegations")}/${row.delegationId}`} className="relative after:absolute after:inset-x-0 after:-inset-y-3 after:content-[''] hover:underline">
                        {name}
                      </Link>
                    ) : (
                      name
                    )}
                  </span>
                </td>
                {COLUMNS.map((column) => (
                  <td key={column.key} className={cn("py-2.5 text-center text-neutral-900 tabular-nums", column.wide && WIDE)}>
                    {column.key === "diff" && values.diff > 0 ? `+${values.diff}` : values[column.key]}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </ScrollRegion>
  );
};
