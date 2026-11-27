"use client";

import { useSearchParams } from "next/navigation";
import { Tabs } from "@/components/UX-UI/Tabs";
import type { DocumentFile } from "@/content/types";
import { EmptyState } from "@/shared/components/EmptyState";
import { DocumentRow } from "./DocumentRow";
import { sportIcon } from "../sportIcons";
import { DocumentsFilters } from "./DocumentsFilters";

export interface DocumentsBrowserProps {
  /** TODOS los documentos del grupo: el recorte se hace aquí, en el navegador. */
  documents: DocumentFile[];
  categories?: { slug: string; label: string }[];
  /** Nombre accesible de la fila de pestañas. */
  categoriesLabel: string;
  /** Rótulo de la pestaña que no filtra. */
  allLabel: string;
  /** Ruta propia, para construir los enlaces de las pestañas. */
  href: string;
  pageSize: number;
  searchable?: boolean;
}

/**
 * Sin tildes y en minúsculas, para que «futbol» encuentre «Fútbol».
 *
 * Es el mismo algoritmo que `normalize` en `fixtureSource`, que es de donde
 * salían estos resultados cuando el recorte lo hacía el servidor. Si allí cambia,
 * aquí también: si no, la copia congelada busca distinto que la landing real.
 */
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/**
 * Listado de documentos que filtra y pagina en el navegador.
 *
 * RAMA DE COPIA CONGELADA. En `main` esto lo hace el servidor: la página lee
 * `searchParams`, se los pasa a `content.listDocuments` y devuelve ya recortada
 * la página que toca. Pages no ejecuta nada en servidor, así que la vista recibe
 * el grupo completo y el recorte se hace aquí leyendo la URL con
 * `useSearchParams`.
 *
 * El resultado se ve igual y las URLs siguen siendo las mismas —`?tipo=`, `?q=`,
 * `?page=`—, así que las pestañas, el buscador y el paginador siguen sirviendo y
 * un enlace filtrado se puede compartir. Lo que cambia es que viajan al navegador
 * todos los documentos del grupo, no solo los ocho de la página. Son 52 fichas de
 * texto: cuando esto salga del CMS y sean miles, este componente deja de servir y
 * hay que volver al recorte en servidor.
 */
export const DocumentsBrowser = ({
  documents,
  categories,
  categoriesLabel,
  allLabel,
  href,
  pageSize,
  searchable,
}: DocumentsBrowserProps) => {
  const params = useSearchParams();
  const category = params.get("tipo") ?? "";
  const search = params.get("q")?.trim() ?? "";
  const requested = Number(params.get("page") ?? 1);
  const page = Number.isFinite(requested) && requested > 0 ? requested : 1;

  const filtered = documents
    .filter((document) => !category || document.category?.slug === category)
    .filter(
      (document) =>
        !search || normalize(document.title).includes(normalize(search)),
    );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  // Una página fuera de rango —al filtrar estando en la 5, por ejemplo— muestra
  // la última que existe en vez de una lista vacía sin explicación.
  const current = Math.min(page, totalPages);
  const items = filtered.slice((current - 1) * pageSize, current * pageSize);

  /** Enlace de una pestaña, conservando la búsqueda y volviendo a la página 1. */
  const categoryHref = (slug?: string) => {
    const next = new URLSearchParams();
    if (slug) next.set("tipo", slug);
    if (search) next.set("q", search);
    const query = next.toString();
    return query ? `${href}?${query}` : href;
  };

  return (
    <>
      {categories && categories.length > 0 && (
        <Tabs
          label={categoriesLabel}
          className="mt-4 md:mt-8"
          items={[
            { label: allLabel, href: categoryHref(), active: !category },
            ...categories.map((item) => ({
              label: item.label,
              href: categoryHref(item.slug),
              active: item.slug === category,
            })),
          ]}
        />
      )}

      {(searchable || totalPages > 1) && (
        <div className="pt-6">
          <DocumentsFilters
            page={current}
            totalPages={totalPages}
            searchable={searchable}
          />
        </div>
      )}

      {/* Encabezado, pestañas y filtros se conservan con la lista vacía: son la
          única forma de deshacer el filtro que la dejó así. */}
      {items.length === 0 ? (
        <EmptyState
          className="mt-8"
          message={
            search || category
              ? "No hay documentos para los filtros seleccionados."
              : "Aún no hay documentos publicados."
          }
        />
      ) : (
        <ul className="mt-4 divide-y divide-dark-blue-100">
          {items.map((document) => (
            <li key={document.id} className="py-2">
              {/* El catálogo de iconos se resuelve aquí y no dentro de la
                  fila: es el call site quien sabe qué se está listando. */}
              <DocumentRow
                document={document}
                icon={sportIcon(document.sportSlug)}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
};
