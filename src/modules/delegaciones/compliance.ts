import { INTENT_LETTERS } from "./complianceFixtures";

/**
 * Certificados de intención de participación de una delegación. Llegarán por la
 * API de la suite; hoy salen de `complianceFixtures.ts` (datos PROVISIONALES).
 */

export type IntentLetterStatus = "received" | "inReview" | "approved" | "rejected";

export interface IntentLetter {
  id: string;
  delegationId: string;
  /** «AAAA-MM-DD» de radicación. */
  date: string;
  status: IntentLetterStatus;
  /** Deporte al que aplica; sin él, el certificado es general de la delegación. */
  sportId?: string;
  /** Sin archivo, aún no se publica; con él, se ve en la plataforma (no en la landing). */
  fileUrl?: string;
}

/** Certificados de la delegación, el más reciente primero. */
export const intentLettersOf = (delegationId: string): IntentLetter[] =>
  INTENT_LETTERS.filter((letter) => letter.delegationId === delegationId).sort((a, b) =>
    b.date.localeCompare(a.date),
  );
