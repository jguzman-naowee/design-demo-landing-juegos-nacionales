import { ArrowRight } from "lucide-react";
import NextLink from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface TextLinkProps {
  children: ReactNode;
  href: string;
  /** Flecha a la derecha. Decorativa: el destino lo dice el texto. */
  withArrow?: boolean;
  className?: string;
}

/**
 * Enlace de navegación en texto. Solo para navegar; para ejecutar acciones va
 * `Button`.
 *
 * El subrayado aparece en hover y foco, no en reposo, porque el diseño lo pide
 * limpio — el color por sí solo no distingue un enlace (WCAG 1.4.1), así que la
 * flecha hace de segunda señal permanente.
 */
export const TextLink = ({
  children,
  href,
  withArrow = true,
  className,
}: TextLinkProps) => (
  <NextLink
    href={href}
    className={cn(
      "inline-flex items-center gap-1 text-base leading-6 font-semibold text-green-500",
      "hover:underline focus-visible:underline",
      className,
    )}
  >
    {children}
    {withArrow ? <ArrowRight aria-hidden className="size-5" /> : null}
  </NextLink>
);
