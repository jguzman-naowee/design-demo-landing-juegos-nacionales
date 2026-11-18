import { getT } from "@/i18n/server";
import { formatDate } from "@/lib/format";
import type { SportEntry } from "../sportsCatalog";
import { SportEntryPicture } from "./SportEntryCard";
import { SportLinks } from "./SportLinks";

/** Fila de la pestaña Manuales: mismo deporte y mismas acciones que la tarjeta. */
export const ManualRow = async ({ entry }: { entry: SportEntry }) => {
  const t = await getT();

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
      <span className="flex size-12 shrink-0 items-center justify-center">
        <SportEntryPicture entry={entry} size={48} />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-base leading-6 font-bold text-ink">{entry.name}</h3>
        <p className="text-sm text-neutral-600">
          {t("sportsHub.manualKind")}
          {entry.manual && ` · ${formatDate(entry.manual.publishedAt, entry.manual.locale)}`}
        </p>
      </div>
      <SportLinks entry={entry} className="w-full sm:w-auto sm:justify-end" />
    </div>
  );
};
