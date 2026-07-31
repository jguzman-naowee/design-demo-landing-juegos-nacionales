import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/UX-UI/Button";
import { cn } from "@/lib/utils";
import { MAIN_ACTION, NAV_ITEMS } from "./navigation";

interface NavMenuProps {
  /** Etiqueta del landmark. Debe ser distinta en cada `<nav>` de la página. */
  label: string;
  className?: string;
}

/**
 * Enlaces del sitio más la acción principal. Lo comparten el header y la barra
 * sticky para que no puedan divergir.
 *
 * Oculto por debajo de `lg` hasta que exista el menú móvil.
 */
export const NavMenu = ({ label, className }: NavMenuProps) => (
  <nav
    aria-label={label}
    className={cn("hidden items-center gap-12 lg:flex", className)}
  >
    <ul className="flex flex-wrap items-center justify-end gap-3">
      {NAV_ITEMS.map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            className="inline-flex h-12 items-center gap-2 rounded-control px-6 text-sm font-semibold text-neutral-900 transition-colors duration-150 hover:bg-surface-alt"
          >
            {item.label}
            {/* Decorativo mientras el submenú no exista. */}
            {item.hasSubmenu ? (
              <ChevronDown aria-hidden className="size-5 text-green-400" />
            ) : null}
          </Link>
        </li>
      ))}
    </ul>

    <Button
      href={MAIN_ACTION.href}
      variant="success"
      size="lg"
      className="h-12 px-6 text-sm"
    >
      {MAIN_ACTION.label}
    </Button>
  </nav>
);
