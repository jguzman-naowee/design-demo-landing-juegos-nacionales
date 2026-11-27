import type { IntentLetter, LeagueRecognition } from "./compliance";

// PROVISIONAL: datos inventados para la demo, mezclando estados a propósito.
// Delegaciones sin entrada (p. ej. Vichada) muestran el estado vacío.
const DEMO_PDF = "/cartas-intencion/carta-intencion-demo.pdf";

export const INTENT_LETTERS: IntentLetter[] = [
  { id: "cl-ant-1", delegationId: "antioquia", date: "2026-09-02", status: "approved", fileUrl: DEMO_PDF },
  { id: "cl-ant-2", delegationId: "antioquia", sportId: "futbol", date: "2026-09-20", status: "inReview", fileUrl: DEMO_PDF },
  { id: "cl-bog-1", delegationId: "bogota-dc", date: "2026-08-28", status: "approved", fileUrl: DEMO_PDF },
  { id: "cl-atl-1", delegationId: "atlantico", date: "2026-09-15", status: "received" },
  { id: "cl-val-1", delegationId: "valle-del-cauca", date: "2026-09-05", status: "approved", fileUrl: DEMO_PDF },
  { id: "cl-val-2", delegationId: "valle-del-cauca", sportId: "judo", date: "2026-10-01", status: "rejected", fileUrl: DEMO_PDF },
  { id: "cl-cho-1", delegationId: "choco", date: "2026-10-12", status: "inReview" },
];

export const LEAGUE_RECOGNITIONS: LeagueRecognition[] = [
  { delegationId: "antioquia", sportId: "atletismo", status: "valid", expiresOn: "2028-03-31" },
  { delegationId: "antioquia", sportId: "futbol", status: "valid", expiresOn: "2027-12-31" },
  { delegationId: "antioquia", sportId: "natacion-carreras", status: "expired", expiresOn: "2026-06-30" },
  { delegationId: "bogota-dc", sportId: "atletismo", status: "valid", expiresOn: "2028-01-15" },
  { delegationId: "bogota-dc", sportId: "boxeo", status: "valid", expiresOn: "2027-11-30" },
  { delegationId: "atlantico", sportId: "beisbol", status: "valid", expiresOn: "2027-09-30" },
  {
    delegationId: "atlantico",
    sportId: "boxeo",
    status: "inconsistent",
    detail: "El NIT de la liga no coincide con el del acto de reconocimiento.",
  },
  { delegationId: "valle-del-cauca", sportId: "judo", status: "expired", expiresOn: "2026-08-15" },
  { delegationId: "valle-del-cauca", sportId: "ciclismo-ruta", status: "valid", expiresOn: "2028-05-31" },
  {
    delegationId: "choco",
    sportId: "atletismo",
    status: "inconsistent",
    detail: "El acto de reconocimiento está a nombre de otra liga.",
  },
];
