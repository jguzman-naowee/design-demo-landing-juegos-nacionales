import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PanelProps {
  /** Título del panel. Se renderiza como `h2`. */
  title: string;
  children: ReactNode;
  className?: string;
  /** Clases del cuerpo. Por defecto, sin relleno: lo pone cada contenido. */
  bodyClassName?: string;
}

/**
 * Bloque con encabezado, divisor y cuerpo.
 *
 * Sin caja: no lleva borde ni fondo propios. La única línea es la que separa el
 * encabezado del cuerpo; si algo dentro necesita marco —una imagen, una tabla— lo
 * pone ese contenido.
 *
 * Separa encabezado de cuerpo por el mismo motivo que `Section`: un panel puede
 * quedarse sin contenido —un directorio sin publicar, una consulta sin
 * resultados— y en ese caso hay que conservar el título y reemplazar solo el
 * cuerpo.
 */
export const Panel = ({
  title,
  children,
  className,
  bodyClassName,
}: PanelProps) => (
  <section className={cn("flex flex-col", className)}>
    <h2 className="pb-6 text-lg leading-[22px] font-bold text-neutral-900">
      {title}
    </h2>

    <div className="h-px bg-dark-blue-100" />

    <div className={bodyClassName}>{children}</div>
  </section>
);
