"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/UX-UI/Button";
import { useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import { isNavItemActive } from "./navActive";
import { NavDropdown } from "./NavDropdown";
import { MAIN_ACTION, NAV_ITEMS, ocultaAttr } from "./navigation";

interface NavMenuProps {
  /** Etiqueta del landmark. Debe ser distinta en cada `<nav>` de la página. */
  label: string;
  className?: string;
}

/**
 * Enlaces del sitio más la acción principal. Lo comparten el header y la barra
 * sticky para que no puedan divergir.
 *
 * Oculto por debajo de `lg`: ahí toma el relevo `MobileNav`, que sirve los mismos
 * `NAV_ITEMS` desde el panel del burger.
 */
export const NavMenu = ({ label, className }: NavMenuProps) => {
  const t = useT();
  const pathname = usePathname();

  return (
  <nav
    aria-label={label}
    // `self-stretch` y la lista a `h-full`: el desplegable necesita medir el alto
    // de la fila del header para poder colgar de su borde inferior. Los enlaces
    // siguen centrados verticalmente dentro de su hueco.
    // `items-stretch`, no `items-center`: con los hijos centrados, la lista medía
    // el alto de sus enlaces (48px) en vez del de la fila, y el desplegable —que
    // cuelga de `top-full`— arrancaba dentro del header. Los ~40px que quedaban
    // tapados por el fondo blanco del header se leían como un hueco vacío arriba
    // del submenú.
    className={cn("hidden items-stretch gap-4 self-stretch lg:flex", className)}
  >
    {/* Separación mínima entre enlaces: el relleno horizontal de cada uno ya
        aporta aire, y sumarle hueco los dejaba flotando sueltos en la fila alta. */}
    <ul className="flex h-full flex-nowrap items-center justify-end gap-0.5 xl:gap-1">
      {NAV_ITEMS.map((item) => (
        <li key={item.id} className="h-full" data-etapa-oculta={ocultaAttr(item.ocultaEn)}>
          {item.children ? (
            <NavDropdown item={item} />
          ) : item.entry ? (
            <span className="flex h-full items-center">
              <Link
                href={item.entry.href}
                aria-current={isNavItemActive(item, pathname) ? "page" : undefined}
                className={cn(
                  "inline-flex h-12 items-center rounded-control px-2 text-base whitespace-nowrap xl:px-4 text-neutral-900 transition-colors duration-150 hover:bg-chrome-hover",
                  isNavItemActive(item, pathname) ? "font-extrabold" : "font-semibold",
                )}
              >
                {t(item.labelKey)}
              </Link>
            </span>
          ) : null}
        </li>
      ))}
    </ul>

    <Button
      href={MAIN_ACTION.href}
      variant="success"
      size="lg"
      // `self-center` porque el `nav` estira a sus hijos y el botón mide 40px.
      className="h-10 shrink-0 self-center px-5 text-base font-bold whitespace-nowrap"
    >
      {t(MAIN_ACTION.labelKey)}
    </Button>
  </nav>
  );
};
