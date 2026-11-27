import Link from "next/link";
import { cn } from "@/lib/utils";
import { TabsScroller } from "./TabsScroller";

export interface TabItem {
  label: string;
  /** Destino. Son enlaces reales: la pestaña activa es un estado de la URL. */
  href: string;
  active: boolean;
}

interface TabsProps {
  items: TabItem[];
  /** Nombre del grupo para lectores de pantalla. */
  label: string;
  className?: string;
}

/**
 * Pestañas de navegación.
 *
 * Son enlaces, no botones: cada pestaña muestra un conjunto distinto de
 * contenido y eso es una URL propia — compartible, indexable y con vuelta atrás.
 * El patrón ARIA de `tablist`/`tabpanel` es para paneles que ya están en la
 * página, no para navegación entre vistas.
 *
 * Server Component: el estado activo lo decide quien renderiza, comparando con la
 * URL actual. Solo el carril (`TabsScroller`) es cliente, por el scroll a la activa.
 */
export const Tabs = ({ items, label, className }: TabsProps) => (
  <nav
    aria-label={label}
    className={cn("border-b border-dark-blue-100", className)}
  >
    <TabsScroller>
      {items.map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            aria-current={item.active ? "page" : undefined}
            // `scroll={false}`: cambiar de pestaña reemplaza contenido dentro de
            // la misma página, y `next/link` por defecto sube el scroll arriba.
            // Perder la posición al filtrar obliga a volver a bajar cada vez.
            scroll={false}
            className={cn(
              "flex h-12 items-center rounded-t-lg px-4 text-sm leading-[18px] font-semibold",
              "transition-colors duration-150",
              // El subrayado activo se pinta con `border-b`, no con un elemento
              // aparte: así ocupa exactamente el ancho de la pestaña y no hay
              // nada que reposicionar.
              item.active
                ? "border-b-[3px] border-green-500 text-green-500"
                : "border-b-[3px] border-transparent text-neutral-600 hover:text-neutral-900",
            )}
          >
            {item.label}
          </Link>
        </li>
      ))}
    </TabsScroller>
  </nav>
);
