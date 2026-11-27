import { CircleAlert, FileText } from "lucide-react";
import { getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { publicPath } from "@/lib/publicPath";
import { getSport } from "@/modules/competition/queries";
import type {
  IntentLetter,
  IntentLetterStatus,
  LeagueRecognition,
  RecognitionStatus,
} from "../compliance";

// UTC fijo: es fecha de calendario y así servidor y navegador pintan lo mismo.
const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

const LETTER_TONE: Record<IntentLetterStatus, string> = {
  approved: "border-success/30 bg-success-50 text-success",
  inReview: "border-warning/30 bg-warning-50 text-warning",
  received: "border-border-soft bg-surface-alt text-ink-soft",
  rejected: "border-danger/30 bg-danger-50 text-danger",
};

const RECOGNITION_TONE: Record<RecognitionStatus, string> = {
  valid: "border-success/30 bg-success-50 text-success",
  expired: "border-danger/30 bg-danger-50 text-danger",
  inconsistent: "border-warning/30 bg-warning-50 text-warning",
};

const Pill = ({ tone, children }: { tone: string; children: string }) => (
  <span
    className={cn(
      "inline-flex flex-none items-center gap-1 rounded-xl border px-3 py-1 text-xs leading-3.5 font-medium",
      tone,
    )}
  >
    <span aria-hidden className="size-1.5 rounded-full bg-current" />
    {children}
  </span>
);

/** Cartas de intención: fecha, estado y descarga. El vacío lo pone `EntitySection`. */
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
            className="relative flex flex-col items-start gap-1 border-t border-border-soft px-4 py-3.5 first:border-t-0"
          >
            <FileText
              aria-hidden
              className="absolute top-3.5 right-4 size-5 text-green-500"
            />
            <Pill tone={LETTER_TONE[letter.status]}>
              {t(`entity.delegation.letterStatus.${letter.status}`)}
            </Pill>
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
                href={publicPath(letter.fileUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex min-h-11 items-center rounded-full border border-border-field px-3.5 text-xs font-extrabold text-ink-soft hover:border-brand-primary hover:text-brand-primary"
              >
                {t("entity.delegation.letterDownload")}
                <span className="sr-only"> ({t("sportsHub.newTab")})</span>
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

/**
 * Reconocimiento deportivo por liga, con aviso arriba si alguno no está vigente.
 * El estado va siempre en texto: el color solo lo refuerza.
 */
export const LeagueRecognitions = async ({
  rows,
}: {
  rows: LeagueRecognition[];
}) => {
  const t = await getT();
  const flagged = rows.filter((row) => row.status !== "valid").length;

  return (
    <div className="flex flex-col gap-3">
      {flagged > 0 && (
        // Región con nombre y no `role="alert"`: llega con la página, no es un evento.
        <section
          aria-labelledby="alerta-reconocimiento"
          className="flex items-start gap-3 rounded-container border border-danger/30 bg-danger-50 px-4 py-3.5"
        >
          <CircleAlert
            aria-hidden
            className="mt-0.5 size-5 flex-none text-danger"
          />
          <div>
            <h3
              id="alerta-reconocimiento"
              className="text-[15px] font-extrabold text-danger"
            >
              {t("entity.delegation.recognitionAlertTitle")}
            </h3>
            <p className="mt-0.5 text-sm text-ink">
              {flagged === 1
                ? t("entity.delegation.recognitionAlert.one")
                : t("entity.delegation.recognitionAlert.other", {
                    count: flagged,
                  })}
            </p>
          </div>
        </section>
      )}

      <ul className="list-none overflow-hidden rounded-container border border-border-soft bg-surface">
        {rows.map((row) => (
          <li
            key={row.sportId}
            className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border-soft px-4 py-3.5 first:border-t-0"
          >
            <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
              <Pill tone={RECOGNITION_TONE[row.status]}>
                {t(`entity.delegation.recognitionStatus.${row.status}`)}
              </Pill>
              <p className="text-[15px] font-extrabold text-ink">
                {getSport(row.sportId)?.name ?? row.sportId}
              </p>
              {row.expiresOn && (
                <p className="text-xs text-neutral-600">
                  {t(
                    row.status === "expired"
                      ? "entity.delegation.recognitionExpired"
                      : "entity.delegation.recognitionUntil",
                    { date: formatDate(row.expiresOn) },
                  )}
                </p>
              )}
              {row.detail && (
                <p className="text-xs text-neutral-600">{row.detail}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};
