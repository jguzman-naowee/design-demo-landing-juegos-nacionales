"use client";

import Link from "next/link";
import { useT } from "@/i18n/LocaleProvider";
import type { MedalType, SessionStatus } from "../types";
import { MedalDot } from "./MedalDot";
import { SportPictogram } from "./SportPictogram";

// UTC y `es-CO` fijos: la fecha es de calendario, no de zona horaria, y así el
// servidor y el navegador pintan lo mismo.
const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("es-CO", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

/** Una participación ya resuelta, lista para pintar (sin objetos del modelo). */
export interface AppearanceRow {
  key: string;
  day: number;
  /** «AAAA-MM-DD». */
  date: string;
  time: string;
  status: SessionStatus;
  /** Resultado de una sesión en juego: puede cambiar. */
  provisional: boolean;
  sportId: string;
  sportName: string;
  /** «800 m · Masculino». */
  eventLabel: string;
  round: string;
  venueName?: string;
  /** Deportista, cuando la lista es de una delegación. */
  athlete?: { id: string; name: string };
  position?: number;
  mark?: string;
  match?: { own: number; other: number; rivalName: string };
  medal?: MedalType;
}

/**
 * Lista de participaciones con su resultado: día y hora, deporte, prueba y
 * ronda, y a la derecha el puesto o el marcador. La medalla se pinta con color
 * y también con texto, para no depender solo del color.
 */
export const AppearanceList = ({
  rows,
  hideSportPictogram,
}: {
  rows: AppearanceRow[];
  /** Si todas las filas son del mismo deporte, el dibujo solo repite lo mismo. */
  hideSportPictogram?: boolean;
}) => {
  const t = useT();

  return (
    <ul className="list-none overflow-hidden rounded-container border border-border-soft bg-surface">
      {rows.map((row) => (
        <li
          key={row.key}
          className="flex flex-col gap-3 border-t border-border-soft px-4 py-4 first:border-t-0 sm:flex-row sm:items-center sm:gap-5"
        >
          <p className="w-24 flex-none text-sm text-neutral-600">
            <span className="block font-semibold text-neutral-900">
              {t("final.day", { day: row.day })}
            </span>
            {formatDate(row.date)} · {row.time}
          </p>

          <div className="flex min-w-0 flex-1 items-center gap-3">
            {!hideSportPictogram && (
              <SportPictogram sportId={row.sportId} className="size-10" />
            )}
            <div className="min-w-0 text-sm">
              <p className="font-semibold text-neutral-900">
                {row.athlete ? (
                  <Link
                    href={`/deportistas/${row.athlete.id}`}
                    className="underline-offset-4 hover:underline focus-visible:underline"
                  >
                    {row.athlete.name}
                  </Link>
                ) : (
                  row.sportName
                )}
              </p>
              <p className="text-neutral-600">
                {row.athlete ? `${row.sportName} · ` : ""}
                {row.eventLabel} · {row.round}
                {row.venueName ? ` · ${row.venueName}` : ""}
              </p>
            </div>
          </div>

          <p className="flex items-center gap-2 text-sm font-semibold text-neutral-900 sm:justify-end">
            {row.provisional ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-50 px-2.5 py-1 text-2xs tracking-label text-warning uppercase">
                {t("final.status.live")}
              </span>
            ) : row.status === "scheduled" ? (
              <span className="inline-flex items-center rounded-full bg-surface-muted px-2.5 py-1 text-2xs tracking-label text-neutral-600 uppercase">
                {t("final.status.scheduled")}
              </span>
            ) : null}
            {row.match
              ? t("final.versus", {
                  own: row.match.own,
                  other: row.match.other,
                  rival: row.match.rivalName,
                })
              : row.position
                ? t("final.position", { n: row.position })
                : null}
            {row.mark && (
              <span className="font-normal text-neutral-600">{row.mark}</span>
            )}
            {row.medal && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 text-2xs tracking-label uppercase">
                <MedalDot type={row.medal} />
                {t(`medals.type.${row.medal}`)}
              </span>
            )}
          </p>
        </li>
      ))}
    </ul>
  );
};
