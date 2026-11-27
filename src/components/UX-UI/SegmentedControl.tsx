import Link from "next/link";
import type { ComponentType, SVGProps } from "react";
import { cn } from "@/lib/utils";

export interface SegmentItem {
  label: string;
  href: string;
  active: boolean;
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
}

interface SegmentedControlProps {
  items: SegmentItem[];
  /** Nombre del grupo para lectores de pantalla. */
  label: string;
  /** Segmento activo en píldora completa, no con el radio de control. */
  pill?: boolean;
  className?: string;
}

/**
 * Control segmentado: opciones excluyentes en una misma barra.
 *
 * Son enlaces, igual que `Tabs`: cada segmento muestra contenido distinto y eso
 * es una URL propia. La diferencia con `Tabs` es de jerarquía visual, no de
 * comportamiento — el segmentado agrupa secciones de primer nivel y las pestañas
 * subdividen la sección activa.
 *
 * Server Component: quien renderiza decide cuál está activo comparando con la URL.
 */
export const SegmentedControl = ({
  items,
  label,
  pill,
  className,
}: SegmentedControlProps) => (
  <nav
    aria-label={label}
    className={cn(
      "flex h-10 items-center rounded-control border border-dark-blue-100 bg-surface p-1",
      className,
    )}
  >
    <ul className="flex h-full w-full items-center justify-center gap-1">
      {items.map(({ label: text, href, active, icon: Icon }) => (
        <li key={href} className="h-full">
          <Link
            href={href}
            aria-current={active ? "page" : undefined}
            // `scroll={false}`: cambiar de pestaña reemplaza contenido dentro de
            // la misma página, y `next/link` por defecto sube el scroll arriba.
            // Perder la posición al filtrar obliga a volver a bajar cada vez.
            scroll={false}
            className={cn(
              // El `after` lleva la zona táctil a 44px sin cambiar la barra.
              "relative flex h-full items-center gap-1 px-3 text-base leading-5 font-semibold after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-['']",
              pill ? "rounded-full" : "rounded-lg",
              "transition-colors duration-150",
              active
                ? "bg-green-500 text-white"
                : "text-neutral-600 hover:text-neutral-900",
            )}
          >
            {Icon && <Icon aria-hidden className="size-5" strokeWidth={1.5} />}
            {text}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
);
