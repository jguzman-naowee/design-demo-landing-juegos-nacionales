import { FileText } from "lucide-react";
import { getT } from "@/i18n/server";
import { getSport } from "@/modules/competition/queries";
import type { IntentLetter } from "../compliance";

// UTC fijo: es fecha de calendario y así servidor y navegador pintan lo mismo.
const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

/**
 * Certificados de intención: solo deporte y fecha, que es lo que el backend trae.
 * Sin estado ni archivo a la vista. El vacío lo pone `Panel`.
 */
export const IntentLetters = async ({
  letters,
}: {
  letters: IntentLetter[];
}) => {
  const t = await getT();

  return (
    <ul className="list-none overflow-hidden rounded-container border border-border-soft bg-surface">
      {letters.map((letter) => {
        const sport = letter.sportId ? getSport(letter.sportId) : undefined;
        return (
          <li
            key={letter.id}
            className="relative flex flex-col items-start gap-1 border-t border-border-soft py-3.5 pr-12 pl-4 first:border-t-0"
          >
            <FileText
              aria-hidden
              className="absolute top-3.5 right-4 size-5 text-green-500"
            />
            <p className="text-[15px] font-extrabold text-ink">
              {sport
                ? t("entity.delegation.letterSport", { sport: sport.name })
                : t("entity.delegation.letterGeneral")}
            </p>
            <p className="text-xs text-neutral-600">
              {t("entity.delegation.letterDate", {
                date: formatDate(letter.date),
              })}
            </p>
          </li>
        );
      })}
    </ul>
  );
};
