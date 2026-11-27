import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/components/UX-UI/Container";
import { RichText } from "@/components/UX-UI/RichText";
import { SportPictogram } from "@/components/UX-UI/SportIcon/SportPictogram";
import { crumb, routeHref } from "@/config/routes";
import { content } from "@/content/services";
import { dummyPhotosFor } from "@/content/services/dummyPhotos";
import { getT } from "@/i18n/server";
import {
  countMedalsOfAthlete,
  countMedalsOfDelegation,
  getSportByName,
} from "@/modules/competition/lookups";
import {
  medalRankOf,
  medalsBySportOfDelegation,
} from "@/modules/competition/medals";
import {
  athletesOfDelegation,
  getSport,
  listSessions,
  sportsOfDelegation,
} from "@/modules/competition/queries";
import { competitionSnapshot } from "@/modules/competition/snapshot";
import type { Delegation } from "@/modules/competition/types";
import { PhotoGrid } from "@/modules/gallery/components/PhotoGrid";
import { NowCard, Panel } from "@/modules/sports/components/SportPanels";
import { MedalChips } from "@/shared/components/competition/MedalChips";
import { ScopedCalendar } from "@/shared/components/competition/ScopedCalendar";
import { ScopedFilters } from "@/shared/components/competition/ScopedFilters";
import { ProfileIntro } from "@/shared/components/entity/ProfileIntro";
import { PageHero } from "@/shared/components/PageHero";
import { intentLettersOf, recognitionsOf } from "../compliance";
import { DelegationAthletes } from "../components/DelegationAthletes";
import {
  IntentLetters,
  LeagueRecognitions,
} from "../components/DelegationCompliance";

/** Cuántos deportistas se ven antes de «Ver todos». */
const ATHLETES_SHOWN = 12;

/** Deportes a la vista en el lateral; el resto se despliega. */
const SPORTS_SHOWN = 6;

const ROW =
  "flex min-h-11 items-center gap-3 border-t border-border py-1.5 first:border-t-0";

/**
 * Ficha de la delegación con la estructura de la del deporte: resumen, filtros,
 * calendario y deportistas a la izquierda; ahora, medallas, deportes e inscripción
 * al lado. En móvil apila con `order`.
 */
export const DelegationProfileView = async ({
  delegation,
}: {
  delegation: Delegation;
}) => {
  const t = await getT();
  const editorial = await content.getEntityEditorial(
    "delegation",
    delegation.id,
  );
  // Sin fotos propias la galería nunca queda vacía: relleno de stock (CLAUDE.md, regla 6).
  const own = await content.listPhotos({
    albumSlug: delegation.id,
    limit: 1000,
  });
  const photos = own.items.length ? own.items : dummyPhotosFor(delegation.id);
  const athletes = athletesOfDelegation(delegation.id);
  const athleteCount = (sportId: string) =>
    athletes.filter((a) => a.sportId === sportId).length;
  const sports = sportsOfDelegation(delegation.id).sort(
    (a, b) => athleteCount(b.id) - athleteCount(a.id),
  );
  const medals = countMedalsOfDelegation(delegation.id);
  const medalSports = medalsBySportOfDelegation(delegation.id);
  const rank = medalRankOf(delegation.id);
  const sessionCount = listSessions({ delegationId: delegation.id }).length;
  const letters = intentLettersOf(delegation.id);
  const recognitions = recognitionsOf(delegation.id);
  const scope = { delegationId: delegation.id };
  const snapshot = competitionSnapshot(scope);

  const sportRow = (sport: (typeof sports)[number]) => (
    <li key={sport.id} className={ROW}>
      <span className="flex size-9 flex-none items-center justify-center rounded-xl bg-surface-muted">
        <SportPictogram
          sportId={sport.id}
          name={sport.name}
          size={28}
          className="size-7 text-ink-soft"
        />
      </span>
      <Link
        href={`/deportes/${sport.id}`}
        className="min-w-0 flex-1 text-sm font-semibold text-ink hover:underline"
      >
        {sport.name}
      </Link>
      <span className="text-[13px] text-neutral-600">
        {t("delegationPage.athletesIn", { count: athleteCount(sport.id) })}
      </span>
    </li>
  );

  return (
    <>
      <PageHero
        crumbs={[
          crumb(t, "home", "nav.home"),
          crumb(t, "delegations"),
          { label: delegation.name },
        ]}
        title={delegation.name}
        description={t("delegationPage.summary", {
          sports: sports.length,
          athletes: athletes.length,
        })}
      >
        {rank && (
          <p className="flex items-baseline gap-2 text-white md:absolute md:right-8 md:bottom-6">
            <b className="text-5xl leading-none font-black">
              {t("delegationPage.rankValue", { rank })}
            </b>
            <span className="text-lg font-light">
              {t("delegationPage.rankLabel")}
            </span>
          </p>
        )}
      </PageHero>

      <Container className="flex flex-col gap-6 pt-8 pb-8">
        <ProfileIntro
          label={t("delegationPage.about")}
          heading={
            editorial?.description || letters.length || recognitions.length
              ? t("delegationPage.about")
              : undefined
          }
          badge={
            delegation.flagUrl && (
              <Image
                src={delegation.flagUrl}
                alt=""
                width={64}
                height={44}
                className="h-11 w-16 rounded-md border border-border-soft object-cover"
              />
            )
          }
          facts={[
            { label: t("entity.facts.medals"), value: medals.total },
            { label: t("entity.facts.sports"), value: sports.length },
            { label: t("entity.facts.athletes"), value: athletes.length },
            { label: t("entity.facts.sessions"), value: sessionCount },
          ]}
        >
          {editorial?.description && (
            <div className="max-w-xl text-ink-soft">
              <RichText value={editorial.description} />
            </div>
          )}
          {(recognitions.length > 0 || letters.length > 0) && (
            <div
              role="group"
              aria-label={t("delegationPage.enrollment")}
              className="mt-1 flex flex-wrap gap-2"
            >
              {recognitions.length > 0 && (
                <a
                  href="#reconocimientos"
                  className="inline-flex min-h-11 items-center rounded-xl border border-green-500 px-4 text-sm font-extrabold text-brand-primary-dark hover:bg-brand-primary-50"
                >
                  {t("entity.delegation.recognition")}
                </a>
              )}
              {letters.length > 0 && (
                <a
                  href="#cartas"
                  className="inline-flex min-h-11 items-center rounded-xl border border-green-500 px-4 text-sm font-extrabold text-brand-primary-dark hover:bg-brand-primary-50"
                >
                  {t("entity.delegation.letters")}
                </a>
              )}
            </div>
          )}
        </ProfileIntro>
      </Container>

      <div className="bg-surface-muted pt-10 pb-12 md:pt-14 md:pb-16">
        <Container>
          <Suspense fallback={null}>
            <ScopedFilters
              scope={scope}
              data={snapshot}
              fields={["sport", "gender", "status"]}
            />
          </Suspense>
          {/* Con `order` el DOM sigue el orden de escritorio; unificarlo exige reescribir las dos columnas (pendiente). */}
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
            <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-7">
              <div className="order-1 min-w-0 md:col-span-2 lg:order-none lg:col-span-1">
                <Suspense
                  fallback={<div className="h-96 rounded-[22px] bg-surface" />}
                >
                  <ScopedCalendar
                    scope={scope}
                    data={snapshot}
                    basePath={`${routeHref("delegations")}/${delegation.id}`}
                    title={t("entity.delegation.calendar")}
                    emptyMessage={t("entity.delegation.calendarEmpty")}
                    showSport
                  />
                </Suspense>
              </div>

              <DelegationAthletes
                id="deportistas"
                title={t("entity.delegation.athletes")}
                emptyMessage={t("entity.delegation.athletesEmpty")}
                className="order-4 md:col-span-2 lg:order-none lg:col-span-1"
                athletes={athletes.map((athlete) => ({
                  id: athlete.id,
                  name: athlete.name,
                  sport: athlete.sport,
                  sportId: getSportByName(athlete.sport)?.id,
                  medals: countMedalsOfAthlete(athlete.id),
                }))}
                shown={ATHLETES_SHOWN}
                directoryHref={`/deportistas?delegacion=${delegation.id}`}
                caption={t("delegationPage.athletesCaption", {
                  name: delegation.name,
                })}
              />
            </div>

            <div className="contents lg:flex lg:flex-col lg:gap-7">
              <NowCard filter={scope} className="order-2 lg:order-none" />

              <Panel
                id="medallas"
                title={t("entity.facts.medals")}
                isEmpty={medals.total === 0}
                emptyMessage={t("entity.delegation.medalsNone")}
                className="order-3 lg:order-none"
              >
                <div className="flex flex-wrap gap-4 border-b border-border pb-4">
                  <MedalChips count={medals} large />
                </div>
                <ul className="flex list-none flex-col">
                  {medalSports.map((row) => (
                    <li
                      key={row.sportId}
                      className={`${ROW} flex-wrap justify-between`}
                    >
                      <Link
                        href={`/deportes/${row.sportId}`}
                        className="text-sm font-semibold text-ink hover:underline"
                      >
                        {getSport(row.sportId)?.name ?? row.sportId}
                      </Link>
                      <span className="flex gap-1.5">
                        <MedalChips count={row} />
                      </span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={routeHref("medals")}
                  className="inline-flex min-h-11 items-center justify-center text-sm font-extrabold text-brand-primary hover:underline"
                >
                  {t("delegationPage.medalTable")}
                </Link>
              </Panel>

              <Panel
                id="deportes"
                title={t("entity.delegation.sports")}
                isEmpty={sports.length === 0}
                emptyMessage={t("entity.delegation.sportsEmpty")}
                className="order-5 lg:order-none"
              >
                <ul className="flex list-none flex-col">
                  {sports.slice(0, SPORTS_SHOWN).map(sportRow)}
                </ul>
                {sports.length > SPORTS_SHOWN && (
                  <details className="group">
                    <summary className="inline-flex min-h-11 cursor-pointer list-none items-center text-sm font-extrabold text-brand-primary hover:underline group-open:hidden">
                      {t("delegationPage.moreSports", { n: sports.length })}
                    </summary>
                    <ul className="flex list-none flex-col border-t border-border">
                      {sports.slice(SPORTS_SHOWN).map(sportRow)}
                    </ul>
                  </details>
                )}
              </Panel>

              <Panel
                id="reconocimientos"
                title={t("entity.delegation.recognition")}
                isEmpty={recognitions.length === 0}
                emptyMessage={t("entity.delegation.recognitionEmpty")}
                className="order-6 lg:order-none"
              >
                <LeagueRecognitions rows={recognitions} />
              </Panel>

              <Panel
                id="cartas"
                title={t("entity.delegation.letters")}
                isEmpty={letters.length === 0}
                emptyMessage={t("entity.delegation.lettersEmpty")}
                className="order-7 md:col-span-2 lg:order-none lg:col-span-1"
              >
                <IntentLetters letters={letters} />
                <p className="text-xs text-neutral-600">
                  {t("entity.delegation.provisional")}
                </p>
              </Panel>
            </div>
          </div>
        </Container>
      </div>

      <Container className="py-10 md:py-14">
        <section
          aria-labelledby="delegacion-galeria"
          className="flex flex-col gap-5"
        >
          <h2
            id="delegacion-galeria"
            className="text-xl leading-7 font-extrabold text-ink"
          >
            {t("delegationPage.galleryTitle")}
          </h2>
          <PhotoGrid photos={photos} />
        </section>
      </Container>
    </>
  );
};
