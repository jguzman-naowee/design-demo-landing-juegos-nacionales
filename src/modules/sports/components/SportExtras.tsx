import Link from "next/link";
import { Container } from "@/components/UX-UI/Container";
import { routeHref } from "@/config/routes";
import { getT } from "@/i18n/server";
import { listEvents, listDelegations, registrationsOfEvent } from "@/modules/competition/queries";
import type { Sport } from "@/modules/competition/types";
import { EmptyState } from "@/shared/components/EmptyState";
import { Flag } from "@/shared/components/competition/Flag";
import { SPORT_REVIEWS } from "../reviews";

/** Reseña y delegaciones participantes de un deporte, bajo su programación. */
export const SportExtras = async ({ sport }: { sport: Sport }) => {
  const t = await getT();
  const review = SPORT_REVIEWS[sport.id];

  const athletesByDelegation = new Map<string, Set<string>>();
  for (const event of listEvents({ sportId: sport.id })) {
    for (const r of registrationsOfEvent(event.id)) {
      const set = athletesByDelegation.get(r.delegationId) ?? new Set<string>();
      set.add(r.athleteId);
      athletesByDelegation.set(r.delegationId, set);
    }
  }
  const delegations = listDelegations()
    .filter((d) => athletesByDelegation.has(d.id))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));

  return (
    <Container className="flex flex-col gap-10 pb-20">
      {review && (
        <section aria-labelledby="sport-review">
          <h2 id="sport-review" className="text-xl font-extrabold text-ink">
            {t("sports.review")}
          </h2>
          <p className="mt-2 max-w-prose text-base text-ink-soft">{review}</p>
        </section>
      )}

      <section aria-labelledby="sport-delegations">
        <h2 id="sport-delegations" className="text-xl font-extrabold text-ink">
          {t("sports.delegations")}
        </h2>
        {delegations.length === 0 ? (
          <EmptyState className="mt-4" message={t("sports.delegationsEmpty")} />
        ) : (
          <ul className="mt-4 grid list-none gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {delegations.map((d) => (
              <li key={d.id}>
                <Link
                  href={`${routeHref("athletes")}?deporte=${encodeURIComponent(sport.name)}&delegacion=${d.id}`}
                  className="flex min-h-11 items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2 hover:border-brand-primary"
                >
                  <Flag url={d.flagUrl} width={32} />
                  <span className="min-w-0 flex-1 text-sm font-bold text-ink">{d.name}</span>
                  <span className="text-xs text-ink-muted">
                    {t(athletesByDelegation.get(d.id)!.size === 1 ? "sports.athletes.one" : "sports.athletes.other", {
                      count: athletesByDelegation.get(d.id)!.size,
                    })}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Container>
  );
};
