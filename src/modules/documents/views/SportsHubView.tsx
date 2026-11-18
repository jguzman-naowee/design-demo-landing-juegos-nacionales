import { hasSportPictogram } from "@/components/UX-UI/SportIcon/SportPictogram";
import { StickyBar } from "@/components/UX-UI/StickyBar";
import Link from "next/link";
import { Banner, INTERIOR_BANNER, MOBILE_ART_RATIO } from "@/components/UX-UI/Banner";
import { Breadcrumb } from "@/components/UX-UI/Breadcrumb";
import { Container } from "@/components/UX-UI/Container";
import { SegmentedControl } from "@/components/UX-UI/SegmentedControl";
import { content } from "@/content/services";
import { getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/shared/components/EmptyState";
import { ManualRow } from "../components/ManualRow";
import { SportEntryCard } from "../components/SportEntryCard";
import { SportsFilters } from "../components/SportsFilters";
import {
  buildSportEntries, filterSportEntries, parseSportsQuery, sportsHref, type SportsRawParams,
} from "../sportsCatalog";

// Tope holgado: la vista filtra en memoria todos los instructivos, no una página.
const ALL_MANUALS = 500;

/**
 * `/deportes`: pictogramas, manuales y programación de cada deporte en una sola
 * página, con la organización de Ciclo Olímpico (filtros a la izquierda, contenido a la derecha).
 */
export const SportsHubView = async ({ params }: { params: SportsRawParams }) => {
  const t = await getT();
  const query = parseSportsQuery(params);
  const manuals = await content.listDocuments({ group: "instructivos", limit: ALL_MANUALS });
  const entries = buildSportEntries(manuals.items);

  const isManuals = query.vista === "manuales";
  // Las tarjetas sin foto ni pictograma oficial se ocultan (DC-036); la lista de manuales no.
  const pool = isManuals
    ? entries.filter((entry) => entry.manual)
    : entries.filter((entry) => entry.pictogram || hasSportPictogram(entry.competitionId ?? entry.key));
  const shown = filterSportEntries(pool, query);
  const countKey = isManuals ? "sportsHub.manualsCount" : "sportsHub.count";
  const count = t(`${countKey}.${pool.length === 1 ? "one" : "other"}` as const, {
    shown: shown.length,
    total: pool.length,
  });

  const empty =
    pool.length === 0 ? (
      <EmptyState message={t(isManuals ? "sportsHub.emptyManuals" : "sportsHub.empty")} />
    ) : (
      <EmptyState
        message={t("state.emptyFiltered")}
        action={
          <Link
            href={sportsHref(query, { q: "", tipo: undefined, programacion: false, paralimpico: false })}
            scroll={false}
            className="rounded-full border border-border-field px-4 py-2 text-sm font-bold text-ink-soft hover:border-brand-primary hover:text-brand-primary"
          >
            {t("sportsHub.clearFilters")}
          </Link>
        }
      />
    );

  return (
    <>
      <Banner
        src="/images/banner-deportes-y-manuales.png"
        // El arte repite «Deportes y manuales», que ya está en el h1: es decorativo.
        alt=""
        label={t("sportsHub.title")}
        rounded
        priority
        className={cn(INTERIOR_BANNER, MOBILE_ART_RATIO.wideFallback)}
      />

      <Container className="pt-14 pb-6 md:pt-22 md:pb-8">
        <Breadcrumb items={[{ label: t("breadcrumb.home"), href: "/" }, { label: t("sportsHub.title") }]} />
        <h1 className="mt-3 font-display text-display-sm text-neutral-900">{t("sportsHub.title")}</h1>
        <p className="text-title-lg text-blue-900">{t("sportsHub.body")}</p>
      </Container>

      <Container className="grid items-start gap-6 pb-24 md:pb-32 lg:grid-cols-[var(--spacing-filters)_minmax(0,1fr)] lg:gap-8">
        <aside className="lg:sticky lg:top-[calc(var(--spacing-header)+1.5rem)]">
          <SportsFilters />
        </aside>

        <div className="min-w-0">
          {/* Barra pegada bajo el header: la vista y el conteo siguen a mano al bajar por 50 tarjetas. */}
          <StickyBar className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface py-3">
            <SegmentedControl
              label={t("sportsHub.view")}
              items={[
                { label: t("sportsHub.view.sports"), href: sportsHref(query, { vista: "deportes" }), active: !isManuals },
                { label: t("sportsHub.view.manuals"), href: sportsHref(query, { vista: "manuales" }), active: isManuals },
              ]}
            />
            <p aria-live="polite" className="text-sm text-neutral-600 tabular-nums">
              {count}
            </p>
          </StickyBar>

          {shown.length === 0 ? (
            <div className="mt-6">{empty}</div>
          ) : isManuals ? (
            <ul className="mt-2 divide-y divide-border">
              {shown.map((entry) => (
                <li key={entry.key}>
                  <ManualRow entry={entry} />
                </li>
              ))}
            </ul>
          ) : (
            <ul className="mt-6 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {shown.map((entry) => (
                <li key={entry.key}>
                  <SportEntryCard entry={entry} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>
    </>
  );
};
