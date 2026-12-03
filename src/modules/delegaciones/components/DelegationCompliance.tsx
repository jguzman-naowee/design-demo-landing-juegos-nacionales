import { FileText } from "lucide-react";
import { MAIN_ACTION } from "@/components/layout/navigation";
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
 * Certificados de intención: fecha y enlace a la plataforma, que es donde se ven
 * (pedido de producto, 2026-12-03). Sin estado a la vista. El vacío lo pone `Panel`.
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
            {letter.fileUrl ? (
              <a
                href={MAIN_ACTION.href}
                className="mt-2 inline-flex min-h-11 items-center rounded-full border border-border-field px-3.5 text-xs font-extrabold text-ink-soft hover:border-brand-primary hover:text-brand-primary"
              >
                {t("entity.delegation.letterView")}
              </a>
            ) : (
              <span className="mt-1 text-xs text-neutral-600">
                {t("entity.delegation.letterPending")}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
};
