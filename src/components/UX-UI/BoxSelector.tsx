import NextLink from "next/link";
import type { ComponentType, SVGProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Acento de la tarjeta. Solo distingue una tarjeta de otra: no comunica estado,
 * así que la información nunca depende del color (WCAG 1.4.1).
 */
export type BoxSelectorTone = "green" | "greenStrong" | "red" | "yellow";

/**
 * Color del borde y del icono de cada tono.
 *
 * Son dos entradas y no una porque el diseño no las tiene siempre iguales:
 * `greenStrong` lleva el borde en verde intenso (#039C28) y el icono en el verde
 * normal (#14A919). El componente aplicaba un único color a los dos, así que ese
 * caso no se podía expresar y la tarjeta salía con el icono más oscuro de lo que
 * debía.
 */
const TONES: Record<BoxSelectorTone, { border: string; icon: string }> = {
  green: { border: "border-accent-green", icon: "text-accent-green" },
  greenStrong: {
    border: "border-accent-green-strong",
    icon: "text-accent-green",
  },
  red: { border: "border-accent-red", icon: "text-accent-red" },
  yellow: { border: "border-accent-yellow", icon: "text-accent-yellow" },
};

interface BoxSelectorProps {
  label: string;
  href: string;
  /** Componente de icono (lucide-react o cualquier SVG que acepte className). */
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  tone?: BoxSelectorTone;
  /** Marca el acceso de la página en la que ya estás. */
  active?: boolean;
  className?: string;
}

/**
 * Tarjeta-enlace de una fila: icono a la izquierda, etiqueta a la derecha y
 * borde de 1px en el color del acento.
 *
 * Es una primitiva y no un componente de la home porque el diseño la reutiliza
 * en otras secciones. Recibe el icono como componente en vez de renderizarlo
 * dentro para que el catálogo de iconos viva en el call site.
 */
export const BoxSelector = ({
  label,
  href,
  icon: Icon,
  tone = "green",
  active,
  className,
}: BoxSelectorProps) => {
  const { border, icon } = TONES[tone];

  return (
    <NextLink
      href={href}
      // `aria-current` además del color: el estado activo no puede depender solo
      // de un fondo (WCAG 1.4.1).
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-14 items-center gap-1.5 rounded-control border py-2 pr-6 pl-1.5",
        "transition-colors duration-150",
        border,
        active ? "bg-surface-muted" : "bg-surface hover:bg-surface-alt",
        className,
      )}
    >
      <span className="flex size-10 shrink-0 items-center justify-center">
        <Icon aria-hidden className={cn("size-5", icon)} strokeWidth={1.5} />
      </span>
      <span className="flex-1 text-base leading-5 font-semibold text-neutral-900">
        {label}
      </span>
    </NextLink>
  );
};
