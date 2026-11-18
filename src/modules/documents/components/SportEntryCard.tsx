import { CalendarDays } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SportPictogram } from "@/components/UX-UI/SportIcon/SportPictogram";
import { getT } from "@/i18n/server";
import type { SportEntry } from "../sportsCatalog";
import { SportLinks } from "./SportLinks";

/** Pictograma decorativo (`alt=""`): el nombre ya va en texto debajo. */
export const SportEntryPicture = ({
  entry,
  size,
}: {
  entry: SportEntry;
  size: number;
}) =>
  entry.pictogram ? (
    <Image
      src={entry.pictogram}
      alt=""
      width={size}
      height={size}
      className="aspect-square size-full object-contain"
    />
  ) : (
    <SportPictogram
      sportId={entry.competitionId ?? entry.key}
      name={entry.name}
      size={size}
      className="text-ink-soft"
    />
  );

/** Línea de apoyo: tipo y, si aplica, paralímpico. */
export const sportMeta = async (entry: SportEntry) => {
  const t = await getT();
  const kind = t(
    entry.kind === "team" ? "sportsHub.meta.team" : "sportsHub.meta.individual",
  );
  return entry.paralympic
    ? `${kind} · ${t("sportsHub.meta.paralympic")}`
    : kind;
};

// Estática, sin volteo: con dos acciones la cara girada tapaba la segunda, y así
// sirve igual con dedo y teclado. En teléfono va en horizontal para no alargar el scroll.
export const SportEntryCard = async ({ entry }: { entry: SportEntry }) => {
  const t = await getT();
  return (
    <article className="relative flex h-full items-center gap-4 rounded-container border border-border bg-surface p-4 min-[420px]:flex-col min-[420px]:gap-3 min-[420px]:text-center">
      {/* Programación como icono flotante: un segundo botón alargaba la tarjeta (DC-035). */}
      {entry.scheduleId && (
        <Link
          href={`/calendario/${entry.scheduleId}`}
          aria-label={`${t("sportsHub.schedule")} ${t("sportsHub.ofSport", { sport: entry.name })}`}
          title={t("sportsHub.schedule")}
          className="absolute top-3 right-3 inline-flex size-9 items-center justify-center rounded-full border border-border bg-surface text-brand-primary transition-colors hover:border-brand-primary hover:bg-brand-primary-50"
        >
          <CalendarDays aria-hidden className="size-4" />
        </Link>
      )}
      <span className="flex size-16 shrink-0 items-center justify-center min-[420px]:size-24">
        <SportEntryPicture entry={entry} size={96} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-3 min-[420px]:items-center">
        <div>
          <h3 className="text-base leading-5 font-bold text-ink">
            {entry.name}
          </h3>
          <p className="mt-1 text-xs text-neutral-600">
            {await sportMeta(entry)}
            {!entry.scheduleId && ` · ${t("sportsHub.noSchedule")}`}
          </p>
        </div>
        <SportLinks
          entry={entry}
          schedule={false}
          className="mt-auto min-[420px]:justify-center"
        />
      </div>
    </article>
  );
};
