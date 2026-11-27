import Link from "next/link";
import { getT } from "@/i18n/server";
import { getDelegation, getEvent } from "@/modules/competition/queries";
import type { Session } from "@/modules/competition/types";
import { SessionStatusPill } from "@/shared/components/competition/SessionStatusPill";

export interface SessionItem {
  session: Session;
  /** Escenario donde se juega. */
  venueName: string;
}

const formatDay = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });

/**
 * Lista de sesiones de una ficha (calendario de la delegación, competencias de
 * la sede). Con `byDay` las agrupa bajo la fecha. El estado vacío lo pone quien
 * la usa, para conservar el título de su sección.
 */
export const EntitySessions = async ({ items, byDay = false }: { items: SessionItem[]; byDay?: boolean }) => {
  const t = await getT();

  const groups = byDay
    ? [...Map.groupBy(items, (item) => item.session.date)].map(([date, rows]) => ({ date, rows }))
    : [{ date: "", rows: items }];

  return (
    <div className="flex flex-col gap-5">
      {groups.map(({ date, rows }) => (
        <section key={date || "all"} aria-label={date ? formatDay(date) : undefined}>
          {date && <h3 className="mb-2 text-sm font-extrabold tracking-wide text-neutral-600 uppercase first-letter:uppercase">{formatDay(date)}</h3>}
          <ul className="list-none overflow-hidden rounded-container border border-border-soft bg-surface shadow-[0_4px_16px_rgba(24,30,71,0.07)] [&>li:nth-child(even)]:bg-surface-soft">
            {rows.map(({ session, venueName }) => {
              const event = getEvent(session.eventId);
              const rivals = session.sides?.map((id) => getDelegation(id)?.name ?? id).join(" vs ");
              return (
                <li key={session.id} className="flex items-start gap-3 px-4 py-3.5">
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <span className="rounded-md bg-surface-alt px-2.5 py-1 text-[13px] font-extrabold tracking-wide uppercase">
                        {session.round}
                      </span>
                      <span className="text-xs text-neutral-600">
                        {session.time} · {venueName}
                      </span>
                    </div>
                    {event && (
                      <p className="text-[15px] font-extrabold">
                        {event.name}{" "}
                        <span className="text-[13px] font-semibold text-ink-soft">
                          · {event.gender} · {event.category}
                        </span>
                      </p>
                    )}
                    {rivals && <p className="text-sm text-neutral-600">{rivals}</p>}
                  </div>
                  <div className="flex flex-none flex-col items-end gap-2">
                    <SessionStatusPill status={session.status} />
                    {event && (
                      <Link
                        href={`/resultados/${event.id}`}
                        className="inline-flex min-h-11 items-center rounded-full border border-border-field px-3.5 text-xs font-extrabold text-ink-soft hover:border-brand-primary hover:text-brand-primary"
                      >
                        {t("sedes.viewEvent")}
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
};
