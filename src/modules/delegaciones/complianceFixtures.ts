import type { IntentLetter } from "./compliance";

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
