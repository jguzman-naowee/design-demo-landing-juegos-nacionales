"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { SearchBox } from "@/components/UX-UI/SearchBox";
import { SegmentedControl } from "@/components/UX-UI/SegmentedControl";
import { Tabs } from "@/components/UX-UI/Tabs";
import { Card } from "@/components/UX-UI/Card";
import { EmptyState } from "@/shared/components/EmptyState";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { useT } from "@/i18n/LocaleProvider";
import { DocumentsBrowser, type DocumentsBrowserProps } from "./DocumentsBrowser";
import { sportPictogram } from "../sportPictograms";

const VIEWS = ["deportes", "manuales"] as const;
type View = (typeof VIEWS)[number];

/**
 * Vista con la que abre cada entrada. `/deportes` abre en los pictogramas;
 * `/reglamento`, que se alcanza desde el lateral de accesos, sigue abriendo en la
 * lista de manuales, que es lo que ese acceso prometía.
 */
const DEFAULT_VIEW: Record<string, View> = {
  "/deportes": "deportes",
  "/reglamento": "manuales",
};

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
  const view = rawView && VIEWS.includes(rawView) ? rawView : defaultView;
  const category = params.get("tipo") ?? "";
  const search = params.get("q")?.trim() ?? "";

  /** Enlace conservando clasificación y búsqueda, salvo lo que se sobrescriba. */
  const linkTo = (changes: {
    vista?: View;
    tipo?: string;
    q?: string;
  }) => {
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
      (!search || normalize(document.sportName ?? document.title).includes(normalize(search))),
  );

  /** Nivel 2. Es el mismo en las dos vistas: se pinta una vez, aquí. */
  const classification = categories && categories.length > 0 && (
    <Tabs
      label={categoriesLabel}
      className="mt-6"
      items={[
        { label: allLabel, href: linkTo({ tipo: "" }), active: !category },
        ...categories.map((item) => ({
          label: item.label,
          href: linkTo({ tipo: item.slug }),
          active: item.slug === category,
        })),
      ]}
    />
  );

  return (
    <>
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
            <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {sports.map((document) => {
                const name = document.sportName ?? document.title;
                const picture = sportPictogram(document.sportSlug);
                return (
                  <li key={document.id}>
                    <Card className="flex h-full flex-col items-center gap-3 p-4 text-center">
                      {/* Decorativo: el nombre de debajo ya dice el deporte. */}
                      {picture && (
                        <Image
                          src={picture}
                          alt=""
                          width={112}
                          height={112}
                          // Zoom in al pasar el cursor. `motion-safe`: con «reducir movimiento»
                          // activado la imagen se queda quieta.
                          className="size-28 object-contain motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out motion-safe:hover:scale-110"
                        />
                      )}
                      <span className="mt-auto text-sm leading-[18px] font-bold text-neutral-900">
                        {name}
                      </span>
                    </Card>
                  </li>
                );
              })}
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
