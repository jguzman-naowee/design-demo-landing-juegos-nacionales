"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import { SportBubbles, type SportBubble } from "./SportBubbles";

export interface StageItem {
  id: string;
  name: string;
  address?: string;
  photo: string;
  sports: SportBubble[];
  accessibility: string[];
}

const PER_PAGE = 3;

const BUTTON =
  "inline-flex size-11 min-w-11 cursor-pointer items-center justify-center rounded-xl border text-sm font-extrabold disabled:cursor-default disabled:opacity-40";

/** Escenarios de la sede, de a tres por página. La paginación es de cliente: son pocos y ya vienen todos. */
export const StagesPager = ({ stages }: { stages: StageItem[] }) => {
  const t = useT();
  const [page, setPage] = useState(0);
  const pages = Math.ceil(stages.length / PER_PAGE);
  const from = page * PER_PAGE;
  const shown = stages.slice(from, from + PER_PAGE);

  return (
    <div className="flex flex-col gap-5">
      <ul className="grid list-none grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((stage) => (
          <li
            key={stage.id}
            className="flex flex-col overflow-hidden rounded-container border border-border-soft bg-surface shadow-[0_4px_16px_rgba(24,30,71,0.07)]"
          >
            {/* El nombre ya enlaza: la foto repite el enlace para el clic, sin duplicarlo para el teclado. */}
            <Link href={`/escenarios/${stage.id}`} tabIndex={-1} aria-hidden className="relative block h-37.5 bg-surface-muted">
              <Image src={stage.photo} alt="" fill sizes="(min-width: 1024px) 380px, 90vw" className="object-cover" />
            </Link>
            <div className="flex flex-1 flex-col gap-3 p-5">
              <div>
                <h3 className="text-xl leading-6 font-black text-neutral-900">
                  <Link href={`/escenarios/${stage.id}`} className="relative underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-3.5 after:content-[''] hover:underline">
                    {stage.name}
                  </Link>
                </h3>
                <p className="mt-0.5 text-sm font-semibold text-neutral-900">{stage.address ?? t("stages.addressPending")}</p>
              </div>
              {stage.sports.length > 0 && <SportBubbles sports={stage.sports} name={stage.name} />}
              {stage.accessibility.length > 0 && (
                <p className="mt-auto text-xs text-neutral-600">
                  {t("stages.accessibility")}: {stage.accessibility.join(" · ")}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>

      {pages > 1 && (
        <nav aria-label={t("sedes.pagerLabel")} className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setPage(page - 1)}
            disabled={page === 0}
            aria-label={t("sedes.pagePrev")}
            className={cn(BUTTON, "border-border-soft bg-surface text-neutral-900")}
          >
            ‹
          </button>
          {Array.from({ length: pages }, (_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setPage(index)}
              aria-label={t("sedes.page", { n: index + 1 })}
              aria-current={index === page ? "page" : undefined}
              className={cn(
                BUTTON,
                index === page ? "border-green-500 bg-green-500 text-white" : "border-border-soft bg-surface text-neutral-900",
              )}
            >
              {index + 1}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPage(page + 1)}
            disabled={page === pages - 1}
            aria-label={t("sedes.pageNext")}
            className={cn(BUTTON, "border-border-soft bg-surface text-neutral-900")}
          >
            ›
          </button>
        </nav>
      )}
    </div>
  );
};
