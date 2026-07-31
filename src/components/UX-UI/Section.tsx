import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { Container } from "./Container";
import { Title } from "./Title";

interface SectionProps {
  children: ReactNode;
  /** Título visible de la sección. Se conserva aunque el cuerpo esté vacío. */
  title?: string;
  /** Micro-etiqueta sobre el título. */
  eyebrow?: string;
  /** Acción a la derecha del título (típicamente "Ver todo"). */
  action?: ReactNode;
  /** Ancla para navegación interna. */
  id?: string;
  tone?: "default" | "alt";
  className?: string;
  contentClassName?: string;
}

/**
 * Envoltura estándar de una sección de página.
 *
 * Separa deliberadamente el ENCABEZADO del CUERPO, porque la regla de estados
 * vacíos exige conservar el título y reemplazar solo el cuerpo por un
 * `EmptyState`. Si el encabezado viviera dentro del cuerpo, esa regla sería
 * imposible de cumplir sin duplicar marcado en cada sección.
 */
export const Section = ({
  children,
  title,
  eyebrow,
  action,
  id,
  tone = "default",
  className,
  contentClassName,
}: SectionProps) => (
  <section
    id={id}
    className={cn(
      "py-14 md:py-20",
      tone === "alt" && "bg-surface-alt",
      className,
    )}
  >
    <Container>
      {(title || action) && (
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10">
          <div>
            {eyebrow && (
              <p className="mb-2 text-2xs font-semibold tracking-eyebrow text-brand-primary uppercase">
                {eyebrow}
              </p>
            )}
            {title && <Title as="h2">{title}</Title>}
          </div>
          {action}
        </div>
      )}
      <div className={contentClassName}>{children}</div>
    </Container>
  </section>
);
