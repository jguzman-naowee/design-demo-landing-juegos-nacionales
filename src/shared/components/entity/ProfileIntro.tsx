import { Children, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface ProfileFact {
  label: string;
  value: ReactNode;
}

/**
 * Primera fila de las fichas de deporte, delegación y escenario: insignia, reseña
 * con sus acciones y los datos clave en una grilla de 2×2.
 */
export const ProfileIntro = ({
  label,
  badge,
  heading,
  children,
  facts,
}: {
  /** Nombre accesible de la fila. */
  label: string;
  badge: ReactNode;
  /** Título de la reseña; se omite si no hay nada debajo. */
  heading?: string;
  children?: ReactNode;
  facts: ProfileFact[];
}) => {
  // Sin reseña ni acciones la fila no deja huecos: los datos pasan a una sola línea de ancho completo.
  const sparse = !heading && Children.toArray(children).length === 0;
  return (
    <section
      aria-label={label}
      className="flex flex-wrap items-center gap-x-8 gap-y-6"
    >
      <span className="flex size-24 flex-none items-center justify-center overflow-hidden rounded-[24px] border border-border bg-surface-muted">
        {badge}
      </span>
      {!sparse && (
        <div className="flex min-w-0 flex-1 basis-72 flex-col items-start gap-2">
          {heading && (
            <h2 className="text-lg font-extrabold text-ink">{heading}</h2>
          )}
          {children}
        </div>
      )}
      <dl
        className={cn(
          "grid flex-1 grid-cols-2 overflow-hidden rounded-container border border-border",
          sparse ? "basis-96 lg:grid-cols-4" : "basis-80",
        )}
      >
        {facts.map((fact) => (
          <div
            key={fact.label}
            className={cn(
              "flex min-w-0 flex-col gap-0.5 border-border px-4 py-2.5 odd:border-r nth-[n+3]:border-t",
              sparse &&
                "lg:border-r-0 lg:border-l lg:nth-[n+3]:border-t-0 lg:first:border-l-0",
            )}
          >
            <dt className="text-xs font-extrabold tracking-label text-neutral-600 uppercase">
              {fact.label}
            </dt>
            <dd className="text-[15px] font-bold text-ink">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
