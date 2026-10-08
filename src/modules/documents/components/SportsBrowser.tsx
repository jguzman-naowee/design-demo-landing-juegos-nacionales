"use client";

import { useSearchParams } from "next/navigation";
import { useRef } from "react";
import { SearchBox } from "@/components/UX-UI/SearchBox";
import { SegmentedControl } from "@/components/UX-UI/SegmentedControl";
import { Tabs } from "@/components/UX-UI/Tabs";
import { EmptyState } from "@/shared/components/EmptyState";
import { useGridEnterAnimation } from "@/shared/hooks/useGridEnterAnimation";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { useT } from "@/i18n/LocaleProvider";
import {
  DocumentsBrowser,
  type DocumentsBrowserProps,
} from "./DocumentsBrowser";
import { SportCard } from "./SportCard";

const VIEWS = ["deportes", "manuales"] as const;
type View = (typeof VIEWS)[number];

/**
 * Interruptor de la vista de manuales. Apagado (decisión de diseño,
 * 2026-10-06): `/deportes` y `/reglamento` muestran solo los pictogramas, con el
 * filtro Todos · Individuales · Conjunto y el buscador, y no hay selector de
 * vista. El código de manuales se conserva tal cual: encenderlo es poner `true`.
 * Mientras esté apagado `?vista=manuales` se ignora.
 */
const MANUALS_ENABLED = false;

/**
 * Vista con la que abre cada entrada. `/deportes` abre en los pictogramas;
 * `/reglamento`, que se alcanza desde el lateral de accesos, sigue abriendo en la
 * lista de manuales, que es lo que ese acceso prometía.
 */
const DEFAULT_VIEW: Record<string, View> = {
  "/deportes": "deportes",
  "/reglamento": "manuales",
};

/**
 * Valor de `?tipo=` de la pestaña «Todos».
 *
 * Existe por la copia estática: entrando directo a una URL con filtro
 * (`?tipo=conjunto`), el enrutador de Next no resuelve el paso a la misma ruta SIN
 * parámetros —el clic en «Todos» no hacía nada y la URL no cambiaba—, mientras que
 * de un valor de `?tipo=` a otro sí. Con parámetro propio, «Todos» es un cambio
 * más entre valores. Equivale a no filtrar.
 */
const ALL_KINDS = "todos";

/** Sin tildes y en minúsculas; mismo criterio que `DocumentsBrowser`. */
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/**
 * Cuerpo de `/deportes` y `/reglamento`: dos vistas sobre los mismos deportes.
 *
 * Tres niveles, cada uno una sola vez y en el mismo sitio en las dos vistas:
 *
 * 1. `SegmentedControl` — qué se ve: pictogramas o manuales.
 * 2. `Tabs` y `SearchBox` — qué deportes: clasificación y búsqueda. Son un único
 *    juego de controles que se conserva al cambiar de vista, no uno por vista.
 * 3. En cada pictograma, el enlace al manual de ese deporte: el único cruce entre
 *    vistas, y lleva la búsqueda ya puesta.
 *
 * Mismo reparto que `SupportSections`: selector de primer nivel y pestañas
 * debajo, leyendo la URL en el navegador porque la copia congelada no tiene
 * servidor que lo haga. La vista de manuales es `DocumentsBrowser` tal cual, sin
 * pestañas propias: las pone este componente.
 */
export const SportsBrowser = (props: DocumentsBrowserProps) => {
  const { documents, categories, categoriesLabel, allLabel, href } = props;
  const t = useT();
  const params = useSearchParams();
  const { get, set } = useUrlFilters();

  const defaultView = DEFAULT_VIEW[href] ?? "deportes";
  const rawView = params.get("vista") as View | null;
  const view: View = !MANUALS_ENABLED
    ? "deportes"
    : rawView && VIEWS.includes(rawView)
      ? rawView
      : defaultView;
  const rawCategory = params.get("tipo") ?? "";
  const category = rawCategory === ALL_KINDS ? "" : rawCategory;
  const search = params.get("q")?.trim() ?? "";

  /** Enlace conservando clasificación y búsqueda, salvo lo que se sobrescriba. */
  const linkTo = (changes: { vista?: View; tipo?: string; q?: string }) => {
    const next = new URLSearchParams();
    const nextView = changes.vista ?? view;
    const nextCategory = "tipo" in changes ? changes.tipo : category;
    const nextSearch = "q" in changes ? changes.q : search;

    // La vista por defecto no lleva parámetro: la URL limpia es la canónica.
    if (nextView !== defaultView) next.set("vista", nextView);
    if (nextCategory) next.set("tipo", nextCategory);
    if (nextSearch) next.set("q", nextSearch);
    const query = next.toString();
    return query ? `${href}?${query}` : href;
  };

  const sports = documents.filter(
    (document) =>
      (!category || document.category?.slug === category) &&
      (!search ||
        normalize(document.sportName ?? document.title).includes(
          normalize(search),
        )),
  );

  // Al cambiar de clasificación o de búsqueda, los deportes entran todos con la
  // misma animación en vez de saltar.
  const grid = useRef<HTMLUListElement>(null);
  useGridEnterAnimation(grid, sports.map((sport) => sport.id).join(","));

  /** Nivel 2. Es el mismo en las dos vistas: se pinta una vez, aquí. */
  const classification = categories && categories.length > 0 && (
    <Tabs
      label={categoriesLabel}
      // Con el selector de vista encima hace falta menos aire que sin él.
      className={MANUALS_ENABLED ? "mt-6" : "mt-8"}
      items={[
        {
          label: allLabel,
          href: linkTo({ tipo: ALL_KINDS, q: "" }),
          active: !category,
        },
        ...categories.map((item) => ({
          label: item.label,
          href: linkTo({ tipo: item.slug, q: "" }),
          active: item.slug === category,
        })),
      ]}
    />
  );

  return (
    <>
      {MANUALS_ENABLED && (
        <SegmentedControl
          label={t("sports.view")}
          className="mt-8 w-fit"
          items={[
            {
              label: t("sports.view.sports"),
              href: linkTo({ vista: "deportes" }),
              active: view === "deportes",
            },
            {
              label: t("sports.view.manuals"),
              href: linkTo({ vista: "manuales" }),
              active: view === "manuales",
            },
          ]}
        />
      )}

      {view === "deportes" ? (
        <>
          {classification}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-6">
            <SearchBox
              label={t("sports.search")}
              placeholder={t("sports.search")}
              defaultValue={get("q")}
              onSearch={(value) => set({ q: value })}
              className="w-full sm:w-72"
            />
            <p aria-live="polite" className="text-sm text-neutral-600">
              {t("sports.count", {
                shown: sports.length,
                total: documents.length,
              })}
            </p>
          </div>

          {/* Encabezado, selector, pestañas y buscador se conservan con la grilla
              vacía: son la forma de deshacer el filtro que la dejó así. */}
          {sports.length === 0 ? (
            <EmptyState
              className="mt-8"
              message={
                search || category ? t("state.emptyFiltered") : t("state.empty")
              }
            />
          ) : (
            <ul
              ref={grid}
              className="relative mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
            >
              {sports.map((document) => (
                <li key={document.id} data-grid-item>
                  <SportCard document={document} />
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <>
          {classification}
          {/* Sin `categories`: las pestañas ya están arriba, una sola vez. */}
          <DocumentsBrowser {...props} categories={undefined} />
        </>
      )}
    </>
  );
};
