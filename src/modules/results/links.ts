import type { Session } from "@/modules/competition/types";

/** Detalle de un partido. Solo existe cuando la sesión ya tiene rivales (`sides`). */
export const matchHref = (session: Pick<Session, "eventId" | "id">) => `/resultados/${session.eventId}/${session.id}`;
