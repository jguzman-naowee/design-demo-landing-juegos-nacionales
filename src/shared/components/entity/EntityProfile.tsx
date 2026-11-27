import Image from "next/image";
import type { ReactNode } from "react";
import { Container } from "@/components/UX-UI/Container";
import { RichText } from "@/components/UX-UI/RichText";
import type { EntityEditorial } from "@/content/types";
import { EmptyState } from "@/shared/components/EmptyState";

export interface EntityFact {
  label: string;
  value: ReactNode;
}

interface EntityProfileProps {
  /** `PageHero` de la ficha, con migas y título. */
  hero: ReactNode;
  /** Lo que escribe una persona en el CMS; vacío, se omite. */
  editorial?: EntityEditorial | null;
  /** Datos clave de la columna izquierda. */
  facts?: EntityFact[];
  /** Pieza visual sobre los datos (pictograma, bandera). */
  badge?: ReactNode;
  children: ReactNode;
}

/**
 * Plantilla común de las fichas (deporte, delegación, sede): hero, columna con
 * foto y datos clave a la izquierda; descripción y secciones a la derecha. Cambia
 * el contenido, no la estructura (spec «mapa-entidades-vistas»).
 */
export const EntityProfile = ({ hero, editorial, facts = [], badge, children }: EntityProfileProps) => (
  // `overflow-x-clip`: ninguna ficha debe dar scroll lateral.
  <div className="overflow-x-clip">
    {hero}
    <Container className="pt-8 pb-24 md:pt-10 md:pb-32">
      <div className="grid items-start gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <aside className="flex flex-col gap-4 rounded-container border border-border-soft bg-surface p-6">
          {badge}
          {editorial?.photo && (
            <Image
              src={editorial.photo.url}
              alt={editorial.photo.alt}
              width={editorial.photo.width ?? 640}
              height={editorial.photo.height ?? 480}
              sizes="(min-width: 1024px) 22rem, 100vw"
              className="h-auto w-full rounded-container object-cover"
            />
          )}
          {facts.length > 0 && (
            <dl className="flex flex-col gap-3">
              {facts.map((fact) => (
                <div key={fact.label} className="rounded-control bg-surface-muted px-4 py-3">
                  <dt className="text-sm text-neutral-600">{fact.label}</dt>
                  <dd className="mt-0.5 text-base text-neutral-900">{fact.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </aside>

        <div className="flex min-w-0 flex-col gap-10">
          {editorial?.description && <RichText value={editorial.description} size="lg" />}
          {children}
        </div>
      </div>
    </Container>
  </div>
);

interface EntitySectionProps {
  title: string;
  /** Mensaje cuando no hay datos: el título se conserva y solo cambia el cuerpo. */
  emptyMessage: string;
  isEmpty: boolean;
  children: ReactNode;
}

/** Sección de una ficha: el encabezado nunca desaparece, solo el cuerpo. */
export const EntitySection = ({ title, emptyMessage, isEmpty, children }: EntitySectionProps) => (
  <section>
    <h2 className="font-display text-title-lg text-neutral-900">{title}</h2>
    <div className="mt-3">{isEmpty ? <EmptyState message={emptyMessage} /> : children}</div>
  </section>
);
