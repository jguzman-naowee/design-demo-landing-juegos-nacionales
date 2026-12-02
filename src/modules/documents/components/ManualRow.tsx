import { CalendarDays, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SportPictogram } from "@/components/UX-UI/SportIcon/SportPictogram";
import { getT } from "@/i18n/server";
import { formatShortDate } from "@/lib/format";
import type { SportEntry } from "../sportsCatalog";
import { SportLinks } from "./SportLinks";

/** Pictograma decorativo (`alt=""`): el nombre ya va en texto al lado. */
const SportEntryPicture = ({ entry, size }: { entry: SportEntry; size: number }) =>
  entry.pictogram ? (
    <Image src={entry.pictogram} alt="" width={size} height={size} className="aspect-square size-full object-contain" />
  ) : (
    <SportPictogram sportId={entry.competitionId ?? entry.key} name={entry.name} size={size} className="text-ink-soft" />
  );

/** Tipo y, si aplica, paralímpico. */
const sportMeta = async (entry: SportEntry) => {
  const t = await getT();
  const kind = t(entry.kind === "team" ? "sportsHub.meta.team" : "sportsHub.meta.individual");
  return entry.paralympic ? `${kind} · ${t("sportsHub.meta.paralympic")}` : kind;
};

const CELL = "border-b border-border-soft px-4 py-2 align-middle xl:px-6";

/** «Ver calendario» del deporte, o la nota de que no tiene programación en la final. */
const CalendarLink = async ({ entry }: { entry: SportEntry }) => {
  const t = await getT();
  return entry.scheduleId ? (
    <Link
      href={`/deportes/${entry.scheduleId}#calendario`}
      className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-brand-primary bg-brand-primary px-4 text-sm font-bold text-white transition-colors hover:border-brand-primary-dark hover:bg-brand-primary-dark"
    >
      <CalendarDays aria-hidden className="size-4 shrink-0" />
      {t("sportsHub.viewCalendar")}
      <span className="sr-only"> {t("sportsHub.ofSport", { sport: entry.name })}</span>
    </Link>
  ) : (
    <span className="text-sm text-neutral-600">{t("sportsHub.noSchedule")}</span>
  );
};

/** Tarjeta de deporte para pantallas por debajo de `lg`, donde la tabla de cuatro columnas no cabe. */
export const ManualCard = async ({ entry }: { entry: SportEntry }) => {
  return (
    <li className="rounded-container border border-border-soft bg-surface p-4">
      <Link
        href={`/deportes/${entry.key}`}
        className="group -m-1 flex min-h-11 items-center gap-3 rounded-control p-1 hover:bg-brand-primary-50"
      >
        <span className="flex size-14 shrink-0 items-center justify-center">
          <SportEntryPicture entry={entry} size={56} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
          <span className="text-base leading-6 font-bold text-ink [overflow-wrap:anywhere]">{entry.name}</span>
          <span className="inline-flex min-h-7 items-center rounded-full bg-surface-muted px-3 text-sm font-bold text-ink-soft">
            {await sportMeta(entry)}
          </span>
        </span>
        <ChevronRight aria-hidden className="size-5 shrink-0 text-brand-primary" />
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border-soft pt-3">
        <SportLinks entry={entry} schedule={false} className="contents" />
        <CalendarLink entry={entry} />
      </div>
    </li>
  );
};

/** Fila de la tabla de `/deportes`: deporte, tipo, documentos y programación. */
export const ManualRow = async ({ entry }: { entry: SportEntry }) => {
  const t = await getT();

  return (
    <tr className="transition-colors hover:bg-surface-muted/50">
      <th scope="row" className={`${CELL} text-left font-normal`}>
        <Link
          href={`/deportes/${entry.key}`}
          className="group -mx-2 flex items-center gap-4 rounded-control px-2 py-1 hover:bg-brand-primary-50"
        >
          {/* 64px caben en la altura que ya fijaban los botones de 40px más el relleno. */}
          <span className="flex size-14 shrink-0 items-center justify-center xl:size-16">
            <SportEntryPicture entry={entry} size={64} />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-base leading-6 font-bold text-ink">{entry.name}</span>
            {/* Sin instructivo (aún no llega) no se anuncia uno. */}
            {entry.manual && (
              <span className="text-sm text-neutral-600">
                {t("sportsHub.manualKind")} · {formatShortDate(entry.manual.publishedAt, entry.manual.locale)}
              </span>
            )}
          </span>
          <ChevronRight aria-hidden className="size-5 shrink-0 text-brand-primary" />
        </Link>
      </th>
      <td className={`${CELL} border-l`}>
        <span className="inline-flex min-h-7 items-center rounded-full bg-surface-muted px-3 text-sm font-bold whitespace-nowrap text-ink-soft">
          {await sportMeta(entry)}
        </span>
      </td>
      <td className={`${CELL} border-l`}>
        <SportLinks entry={entry} schedule={false} className="xl:flex-nowrap" />
      </td>
      <td className={`${CELL} border-l text-right`}>
        <CalendarLink entry={entry} />
      </td>
    </tr>
  );
};
