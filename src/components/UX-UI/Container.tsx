import { cn } from "@/lib/utils";
import type { ElementType, ReactNode } from "react";

interface ContainerProps {
  children: ReactNode;
  className?: string;
  /** Por defecto `div`; usar `section`/`header`/`footer` según el contexto. */
  as?: ElementType;
}

/**
 * Columna de contenido del sitio. Todo lo que deba alinear con el header pasa
 * por aquí — así el ancho vive en un solo sitio (`--container-site`).
 */
export const Container = ({
  children,
  className,
  as: Tag = "div",
}: ContainerProps) => (
  <Tag className={cn("mx-auto w-full max-w-site px-5 md:px-8", className)}>
    {children}
  </Tag>
);
