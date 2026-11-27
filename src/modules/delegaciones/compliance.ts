import { INTENT_LETTERS, LEAGUE_RECOGNITIONS } from "./complianceFixtures";

/**
 * Documentos de habilitación de una delegación: cartas de intención de
 * participación y reconocimiento deportivo de sus ligas. Llegarán por la API de
 * la suite; hoy salen de `complianceFixtures.ts` (datos PROVISIONALES de demo).
 */

export type IntentLetterStatus = "received" | "inReview" | "approved" | "rejected";

export interface IntentLetter {
  id: string;
  delegationId: string;
  /** «AAAA-MM-DD» de radicación. */
  date: string;
  status: IntentLetterStatus;
  /** Deporte al que aplica; sin él, la carta es general de la delegación. */
  sportId?: string;
  /** Sin archivo, la carta está radicada pero aún no se publica. */
  fileUrl?: string;
}

export type RecognitionStatus = "valid" | "expired" | "inconsistent";

/** Reconocimiento deportivo de la liga departamental de un deporte. */
export interface LeagueRecognition {
  delegationId: string;
  sportId: string;
  status: RecognitionStatus;
  /** «AAAA-MM-DD» de vencimiento del acto. */
  expiresOn?: string;
  /** Qué no cuadra, cuando el estado es `inconsistent`. */
  detail?: string;
}

/** Cartas de la delegación, la más reciente primero. */
export const intentLettersOf = (delegationId: string): IntentLetter[] =>
  INTENT_LETTERS.filter((letter) => letter.delegationId === delegationId).sort((a, b) =>
    b.date.localeCompare(a.date),
  );

/** Reconocimientos de sus ligas, con los que requieren atención primero. */
export const recognitionsOf = (delegationId: string): LeagueRecognition[] =>
  LEAGUE_RECOGNITIONS.filter((row) => row.delegationId === delegationId).sort(
    (a, b) => Number(a.status === "valid") - Number(b.status === "valid"),
  );
