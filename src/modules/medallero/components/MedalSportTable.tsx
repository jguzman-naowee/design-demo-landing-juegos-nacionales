"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useState } from "react";
import { TABLE_HEAD_CELL } from "@/components/UX-UI/table";
import { routeHref } from "@/config/routes";
import { useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import { DelegationFlag } from "@/modules/competition/components/DelegationFlag";
import type { MedalType } from "@/modules/competition/types";
import { Counts, ToggleButton } from "./MedalCells";
import { MedalIcon } from "./MedalIcon";

export interface MedalSportRow {
  id: string;
  name: string;
  /** Ruta del pictograma, ya resuelta en el servidor. */
  pictogram?: string;
  gold: number;
  silver: number;
  bronze: number;
  total: number;
  /** Las delegaciones con medalla en el deporte, ya ordenadas, con puesto (empatan igual). */
  delegations: {
    rank: number;
    slug: string;
    name: string;
    initials: string;
    gold: number;
    silver: number;
    bronze: number;
  }[];
}

const METALS: MedalType[] = ["gold", "silver", "bronze"];

/** Medallero por deporte: cada fila se abre para ver qué delegaciones ganaron sus medallas. */
export const MedalSportTable = ({ rows }: { rows: MedalSportRow[] }) => {
  const t = useT();
  const [open, setOpen] = useState<Set<string>>(new Set());
  const toggle = (id: string) =>
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const labels = {
    gold: t("medals.type.gold"),
    silver: t("medals.type.silver"),
    bronze: t("medals.type.bronze"),
  };

  return (
    <div className="mt-6 overflow-clip rounded-container border border-border-soft bg-surface">
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">{t("medals.tableBySport")}</caption>
        <thead>
          <tr>
            <th scope="col" className={cn(TABLE_HEAD_CELL, "px-1.5 md:px-5")}>
              {t("medals.col.sport")}
            </th>
            {METALS.map((type) => (
              <th key={type} scope="col" className={cn(TABLE_HEAD_CELL, "px-1 text-center md:px-2")}>
                <span className="inline-flex items-center justify-center gap-2">
                  <MedalIcon type={type} size={18} />
                  <span className="sr-only md:not-sr-only">{labels[type]}</span>
                </span>
              </th>
            ))}
            <th scope="col" className={cn(TABLE_HEAD_CELL, "px-0 text-center md:px-2")}>
              <span className="inline-flex items-center justify-center gap-2">
                {/* Igual que en la tabla por delegación: las tres medallas hacen de ícono de total. */}
                <span aria-hidden className="flex -space-x-2">
                  {METALS.map((type) => (
                    <MedalIcon key={type} type={type} size={16} />
                  ))}
                </span>
                <span className="sr-only sm:not-sr-only">{t("medals.col.total")}</span>
              </span>
            </th>
            <th scope="col" className={cn(TABLE_HEAD_CELL, "w-10 px-0.5 md:w-14 md:px-4")}>
              <span className="sr-only">{t("medals.byDelegation")}</span>
            </th>
          </tr>
        </thead>
        {rows.map((row, index) => {
          const expanded = open.has(row.id);
          return (
            <tbody key={row.id} className={cn("border-t border-border-soft", expanded && "[&>tr>:first-child]:border-l-4 [&>tr>:first-child]:border-l-green-500")}>
              <tr className={cn("text-sm text-neutral-900 md:text-base", index % 2 === 1 ? "bg-surface-muted" : "bg-surface")}>
                <th scope="row" className="px-1.5 py-3 text-left font-medium md:px-5">
                  <span className="flex items-center gap-2 md:gap-3">
                    {row.pictogram && (
                      <Image src={row.pictogram} alt="" width={48} height={48} className="size-7 flex-none object-contain md:size-8" />
                    )}
                    <Link href={`/deportes/${row.id}`} className="underline-offset-4 hover:text-green-500 hover:underline focus-visible:underline">
                      {row.name}
                    </Link>
                  </span>
                </th>
                <Counts item={row} />
                <td className="px-0.5 py-3 text-right md:px-4">
                  <ToggleButton
                    expanded={expanded}
                    label={t("medals.expandSport", { name: row.name })}
                    controls={`medals-sport-${row.id}`}
                    onClick={() => toggle(row.id)}
                  />
                </td>
              </tr>
              {expanded && (
                <Fragment>
                  {row.delegations.map((item, itemIndex) => (
                    <tr
                      key={item.slug}
                      id={itemIndex === 0 ? `medals-sport-${row.id}` : undefined}
                      className={cn("animate-fade-up text-sm text-neutral-900", (index + itemIndex) % 2 === 0 ? "bg-surface-muted" : "bg-surface")}
                      style={{ animationDelay: `${itemIndex * 30}ms` }}
                    >
                      <th scope="row" className="px-1.5 py-3 text-left font-medium md:px-5">
                        <span className="flex items-center gap-2 pl-2 md:gap-3 md:pl-9">
                          <span className="w-5 text-center text-xs font-semibold text-neutral-600 tabular-nums">{item.rank}</span>
                          <DelegationFlag delegation={item} className="w-6 text-xs md:w-8" />
                          <Link href={`${routeHref("delegations")}/${item.slug}`} className="hover:underline">
                            {item.name}
                          </Link>
                        </span>
                      </th>
                      <Counts item={item} muted />
                      <td />
                    </tr>
                  ))}
                </Fragment>
              )}
            </tbody>
          );
        })}
      </table>
    </div>
  );
};
