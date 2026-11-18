import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/components/UX-UI/Container";
import { cn } from "@/lib/utils";
import { getT } from "@/i18n/server";
import type { Athlete } from "@/modules/athletes/types";
import {
  appearancesOfAthlete,
  getFinalDelegation,
} from "@/modules/competition/lookups";
import { EmptyState } from "@/shared/components/EmptyState";
import { PageHero } from "@/shared/components/PageHero";
import { AthleteEvents } from "../components/AthleteEvents";
import { BackLink } from "../components/BackLink";
import { SportTag } from "../components/SportTag";
import { sexOf } from "../data";
import { crumb, routeHref } from "@/config/routes";

/**
 * Ficha del deportista, con la estructura de la ficha de referencia de
 * Intercolegiados: miga y banda arriba; a la izquierda la tarjeta de la persona,
 * a la derecha la fase, el deporte y sus pruebas.
 *
 * Dos diferencias, ambas por el contexto de esta landing:
 *
 * - Sin fotografía real todavía: se muestra la silueta según el sexo
 *   (`public/images/deportistas`) y, cuando el deportista traiga `photoUrl`, esa.
 * - Sin selector de evento ni de fase. Hay una sola, la final nacional, y se
 *   muestra como dato (la tarjeta «Fase»), no como algo que elegir.
 *
 * Los datos son de ejemplo (ver `data.ts` y `modules/athletes`).
 */
export const AthleteProfileView = async ({ athlete }: { athlete: Athlete }) => {
  const t = await getT();
  const delegation = getFinalDelegation(athlete.delegationId);
  const appearances = appearancesOfAthlete(athlete);

  const facts = [
    {
      label: t("athletes.col.delegation"),
      value: (
        <Link
          href={`${routeHref("athletes")}?delegacion=${athlete.delegationId}`}
          aria-label={t("athletes.ofDelegation", { name: athlete.department })}
          className="relative after:absolute after:inset-x-0 after:-inset-y-3.5 after:content-[''] flex items-center gap-2 hover:underline"
        >
          {delegation && (
            <Image
              src={`/images/delegaciones/${delegation.slug}.png`}
              alt=""
              width={28}
              height={18}
              className="h-[18px] w-7 rounded-[3px] border border-border-soft object-cover"
            />
          )}
          {athlete.department}
        </Link>
      ),
    },
    {
      label: t("athletes.col.sex"),
      value: t(`athletes.sex.${sexOf(athlete)}`),
    },
    ...(athlete.classification
      ? [
          {
            label: t("athlete.classification"),
            value: athlete.classification,
          },
        ]
      : []),
  ];

  return (
    // `overflow-x-clip`: ninguna ficha debe dar scroll lateral.
    <div className="overflow-x-clip">
      <PageHero
        crumbs={[
          crumb(t, "home", "nav.home"),
          crumb(t, "athletes", "athletes.crumb"),
          { label: athlete.name },
        ]}
        title={athlete.name}
      />
      <Container className="pt-6 pb-24 md:pt-8 md:pb-32">
        <div>
          <Suspense fallback={<div className="size-11" />}>
            <BackLink />
          </Suspense>
        </div>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
          {/* ── La persona ────────────────────────────────────────────────── */}
          <aside className="rounded-container border border-border-soft bg-surface p-6">
            {/* Sin foto real, la silueta según el sexo. Es decorativa: el nombre
                va justo debajo. El fondo del dibujo es blanco; `multiply` lo
                funde con el gris de la caja. */}
            <div className="mx-auto mb-6 aspect-square w-full max-w-72 overflow-hidden rounded-container bg-surface-muted">
              <Image
                src={
                  athlete.photoUrl ??
                  `/images/deportistas/perfil-${sexOf(athlete) === "mujer" ? "mujer" : "hombre"}.png`
                }
                alt=""
                width={384}
                height={384}
                priority
                className={cn(
                  "size-full object-cover",
                  !athlete.photoUrl && "mix-blend-multiply",
                )}
              />
            </div>

            {/* El `h1` es el del encabezado; aquí el nombre solo rotula la foto. */}
            <p className="text-center font-display text-title-lg text-neutral-900 text-balance">
              {athlete.name}
            </p>

            <dl className="mt-6 flex flex-col gap-3">
              {facts.map((fact) => (
                <div
                  key={fact.label}
                  className="rounded-control bg-surface-muted px-4 py-3"
                >
                  <dt className="text-sm text-neutral-600">{fact.label}</dt>
                  <dd className="mt-0.5 text-base text-neutral-900">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </aside>

          {/* ── Deporte y pruebas ───────────────────────────────────── */}
          <div className="flex min-w-0 flex-col gap-4">
            <section className="rounded-container border border-border-soft bg-surface px-6 py-5">
              <h2 className="text-sm text-neutral-600">
                {t("athletes.col.sport")}
              </h2>
              <SportTag
                sport={athlete.sport}
                size="lg"
                link
                className="mt-3 gap-4"
              />
            </section>

            <section className="mt-2">
              <h2 className="font-display text-title-lg text-neutral-900">
                {t("athletes.col.event")}
              </h2>
              <div className="mt-3">
                {appearances.length === 0 ? (
                  <EmptyState message={t("athlete.eventsEmpty")} />
                ) : (
                  <AthleteEvents
                    appearances={appearances}
                    classification={athlete.classification}
                    delegationId={athlete.delegationId}
                  />
                )}
              </div>
            </section>
          </div>
        </div>
      </Container>
    </div>
  );
};
