import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/UX-UI/Container";
import { SportPictogram } from "@/components/UX-UI/SportIcon/SportPictogram";
import { getT } from "@/i18n/server";
import { listEvents, listSessions, listSports } from "@/modules/competition/queries";
import { SessionStatusPill } from "@/shared/components/competition/SessionStatusPill";
import { EmptyState } from "@/shared/components/EmptyState";

/** Índice de deportes de la final, en la familia visual del calendario. */
export const SportsIndexView = async () => {
  const t = await getT();
  const sports = listSports();

  return (
    <div className="pb-20">
      <Container className="pt-12 pb-6 md:pt-16 md:pb-8">
        <p className="text-xs font-extrabold tracking-eyebrow text-brand-primary uppercase">{t("sports.eyebrow")}</p>
        <h1 className="mt-3 text-display-xs text-neutral-900">{t("sports.title")}</h1>
        <p className="mt-2 text-sm text-neutral-600">{t("sports.subtitle")}</p>
      </Container>

      <Container>
        {sports.length === 0 ? (
          <EmptyState />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sports.map((sport) => {
              const events = listEvents({ sportId: sport.id }).length;
              const sessions = listSessions({ sportId: sport.id });
              const done = sessions.filter((s) => s.status === "finished").length;
              const live = sessions.some((s) => s.status === "live");
              return (
                <li key={sport.id}>
                  <Link
                    href={`/deportes/${sport.id}#calendario`}
                    className="group flex h-full items-center gap-4 rounded-container border border-border bg-surface-alt p-4 transition-[border-color,background-color,transform] duration-200 hover:border-brand-primary hover:bg-surface motion-safe:hover:-translate-y-0.5 sm:p-5"
                  >
                    <span className="flex size-20 shrink-0 items-center justify-center sm:size-24">
                      <SportPictogram sportId={sport.id} name={sport.name} size={96} className="size-18 text-ink-soft sm:size-22" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-lg font-bold text-ink">{sport.name}</span>
                        {live && <SessionStatusPill status="live" />}
                      </span>
                      <span className="mt-0.5 block text-sm text-neutral-600">
                        {t(sport.kind === "team" ? "sports.team" : "sports.individual")}
                        {sport.paralympic && ` · ${t("sports.paralympic")}`}
                        {events > 0 && ` · ${t(events === 1 ? "competition.events.one" : "competition.events.other", { count: events })}`}
                      </span>
                      {sessions.length > 0 && (
                        <span className="mt-3 flex items-center gap-3">
                          <span aria-hidden className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted">
                            <span
                              className="block h-full rounded-full bg-brand-primary"
                              style={{ width: `${(done / sessions.length) * 100}%` }}
                            />
                          </span>
                          <span className="shrink-0 text-xs text-neutral-600 tabular-nums">
                            {t("sports.progress", { done, total: sessions.length })}
                          </span>
                        </span>
                      )}
                    </span>
                    <ChevronRight
                      aria-hidden
                      className="size-5 shrink-0 text-ink-muted transition-transform group-hover:text-brand-primary motion-safe:group-hover:translate-x-0.5"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Container>
    </div>
  );
};
