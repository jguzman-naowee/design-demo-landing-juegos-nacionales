import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/components/UX-UI/Container";
import { cn } from "@/lib/utils";
import { getT } from "@/i18n/server";
import type { Athlete } from "@/modules/athletes/types";
import { MedalDot } from "@/modules/competition/components/MedalDot";
import { type Etapa, ETAPAS } from "@/modules/competition/etapa";
import {
  appearancesOfAthlete,
  getFinalDelegation,
  standingsOfEvent,
} from "@/modules/competition/lookups";
import { getEvent } from "@/modules/competition/queries";
import { MedalChips } from "@/shared/components/competition/MedalChips";
import { EmptyState } from "@/shared/components/EmptyState";
import { PorEtapa } from "@/shared/components/etapa/PorEtapa";
import { SoloEn } from "@/shared/components/etapa/SoloEn";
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

  /** Pruebas y medallas a esa etapa; solo estas dos secciones cambian con ella. */
  const calcular = (etapa: Etapa) => {
    const appearances = appearancesOfAthlete(athlete, etapa);
    // De las pruebas y no de `medalsOfAthlete`: esa solo lleva las individuales y
    // en conjunto la medalla es de la delegación. Una por prueba.
    const medals = [
      ...new Map(
        appearances
          .filter((a) => a.medal && getEvent(a.eventId)?.awardsMedals)
          .map((a) => [a.eventId, a]),
      ).values(),
    ];
    const medalCount = { gold: 0, silver: 0, bronze: 0 };
    for (const { medal } of medals) if (medal) medalCount[medal] += 1;
    // Los deportes de conjunto muestran su tabla: también cuenta para saber si dos etapas se ven igual.
    const teamEvents = [
      ...new Set(
        appearances
          .filter((a) => a.sport.kind === "team")
          .map((a) => a.eventId),
      ),
    ];
    return {
      appearances,
      medalCount,
      medals,
      standings: teamEvents.map((id) => standingsOfEvent(id, etapa)),
    };
  };
  const porEtapa = Object.fromEntries(
    ETAPAS.map((etapa) => [etapa, calcular(etapa)]),
  ) as Record<Etapa, ReturnType<typeof calcular>>;

  const facts = [
    {
      label: t("athletes.col.delegation"),
      value: (
        <Link
          href={`${routeHref("delegations")}/${athlete.delegationId}`}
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
    <>
    {/* Sin deportistas cargados la ficha no existe: se conserva el encabezado del listado. */}
    <SoloEn etapas={["sin-contenido"]}>
      <PageHero
        crumbs={[
          crumb(t, "home", "nav.home"),
          crumb(t, "athletes", "athletes.crumb"),
        ]}
        title={t("athletes.title")}
        description={t("athletes.body")}
      />
      <Container className="pt-10 pb-24 md:pt-14 md:pb-32">
        <EmptyState message={t("athlete.notLoaded")} />
      </Container>
    </SoloEn>
    {/* `overflow-x-clip`: ninguna ficha debe dar scroll lateral. */}
    <div data-etapa-oculta="sin-contenido" className="overflow-x-clip">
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
          <aside className="rounded-container border border-border-soft bg-surface p-4 md:p-6">
            {/* Sin foto real, la silueta según el sexo. Es decorativa: el nombre
                va justo debajo. El fondo del dibujo es blanco; `multiply` lo
                funde con el gris de la caja. */}
            <div className="mx-auto mb-4 aspect-square w-40 max-w-72 overflow-hidden rounded-container bg-surface-muted md:mb-6 md:w-full">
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

            {/* El `h1` es el del encabezado; aquí el nombre solo rotula la foto y en móvil sobra. */}
            <p className="hidden text-center font-display text-title-lg text-neutral-900 text-balance md:block">
              {athlete.name}
            </p>

            <dl className="flex flex-col gap-3 md:mt-6">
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
                {t("athlete.medals")}
              </h2>
              <div className="mt-3">
                <PorEtapa
                  clave={(etapa) =>
                    JSON.stringify(porEtapa[etapa].medals.map((m) => [m.eventId, m.medal]))
                  }
                  vista={(etapa) => {
                    const { medalCount, medals } = porEtapa[etapa];
                    return medals.length === 0 ? (
                      <EmptyState className="py-6 md:py-12" message={t("athlete.medalsNone")} />
                    ) : (
                      <div className="rounded-container border border-border-soft bg-surface px-5 py-4">
                        <div className="flex flex-wrap gap-4 border-b border-border-soft pb-4">
                          <MedalChips count={medalCount} large />
                        </div>
                        <ul className="list-none divide-y divide-border-soft">
                          {medals.map((item) => (
                            <li key={item.eventId}>
                              <Link
                                href={`/resultados/${item.eventId}`}
                                className="flex min-h-11 items-center gap-2.5 py-2 text-base font-semibold text-neutral-900 underline-offset-4 hover:text-green-500 hover:underline"
                              >
                                {item.medal && <MedalDot type={item.medal} />}
                                {item.medal && (
                                  <span className="font-normal text-neutral-600">
                                    {t(`medals.type.${item.medal}`)} ·
                                  </span>
                                )}
                                {item.eventLabel}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  }}
                />
              </div>
            </section>

            <section className="mt-2">
              <h2 className="font-display text-title-lg text-neutral-900">
                {t("athletes.col.event")}
              </h2>
              <div className="mt-3">
                {/* Una variante por cada juego distinto de pruebas, posiciones y marcadores. */}
                <PorEtapa
                  clave={(etapa) => JSON.stringify(porEtapa[etapa])}
                  vista={(etapa) =>
                    porEtapa[etapa].appearances.length === 0 ? (
                      <EmptyState className="py-6 md:py-12" message={t("athlete.eventsEmpty")} />
                    ) : (
                      <AthleteEvents
                        appearances={porEtapa[etapa].appearances}
                        classification={athlete.classification}
                        delegationId={athlete.delegationId}
                        etapa={etapa}
                      />
                    )
                  }
                />
              </div>
            </section>
          </div>
        </div>
      </Container>
    </div>
    </>
  );
};
