"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useId, useState } from "react";
import { Button } from "@/components/UX-UI/Button";
import { cn } from "@/lib/utils";
import { MAIN_ACTION, NAV_ITEMS, type NavItem } from "./navigation";
import { useT } from "@/i18n/LocaleProvider";

/**
 * Radio inferior del panel, en px. Es `--radius-container`; se repite como número
 * porque el recorte animado lo necesita así. Mismo motivo que en `NavDropdown`.
 */
const PANEL_RADIUS = 20;

/**
 * Recorte que revela un bloque de arriba abajo.
 *
 * Cerrado recorta el 100% por abajo, así que el bloque sigue midiendo lo que mide
 * y no hay que conocer su alto. `clip-path` interpola en los dos sentidos en todos
 * los navegadores, que es lo que `grid-template-rows: 0fr/1fr` no hace.
 */
const revealFrom = (open: boolean, radius = 0) =>
  open
    ? `inset(0 round 0 0 ${radius}px ${radius}px)`
    : `inset(0 0 100% 0 round 0 0 ${radius}px ${radius}px)`;

interface MobileNavProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Menú de navegación para pantallas por debajo de `lg`, donde `NavMenu` no cabe.
 *
 * Mantiene el lenguaje del desplegable de escritorio en vez de inventar otro: un
 * panel que cuelga del canto inferior del header, con su mismo fondo, el mismo
 * recorte animado y el mismo radio. A ancho completo no hacen falta las cuñas de
 * empalme de `NavDropdown` — los cantos del panel coinciden con los del viewport,
 * así que no hay muescas que tapar.
 *
 * Los apartados con hijos se abren en el sitio, como acordeón. Un submenú flotante
 * sobre un panel que ya flota se lee como dos capas sin relación, y en táctil no
 * hay `hover` que las hile.
 *
 * El estado vive en `Header` porque la fila principal tiene que soltar su radio
 * inferior mientras el panel está abierto: si no, entre header y panel asoman dos
 * muescas del fondo de la página.
 */
export const MobileNav = ({ open, onOpenChange }: MobileNavProps) => {
  const t = useT();
  const panelId = useId();
  const [section, setSection] = useState<string | null>(null);

  // Cerrar es siempre lo mismo: plegar el panel y olvidar qué apartado estaba
  // desplegado, para que la próxima apertura no arranque a medio abrir.
  const close = useCallback(() => {
    onOpenChange(false);
    setSection(null);
  }, [onOpenChange]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    // Navegar cierra el menú, y los enlaces del panel ya lo hacen en su `onClick`.
    // Queda atrás/adelante del navegador, que no pasa por ningún enlace: con el App
    // Router el panel no se desmonta al cambiar de ruta y se quedaría abierto sobre
    // la página nueva.
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("popstate", close);

    // El panel cuelga de un header `sticky`: si la página sigue moviéndose detrás,
    // el menú viaja con ella y el gesto se lee como que la página se ha escapado.
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("popstate", close);
      document.body.style.overflow = overflow;
    };
  }, [open, close]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={t(open ? "header.menuClose" : "header.menuOpen")}
        onClick={() => (open ? close() : onOpenChange(true))}
        className="flex size-12 cursor-pointer items-center justify-center rounded-control text-neutral-900 transition-colors duration-150 hover:bg-chrome-hover"
      >
        {/* Las dos aspas se cruzan en el mismo hueco en vez de sustituirse: así el
            botón no cambia de tamaño a media transición. */}
        <span className="relative block size-6">
          <Menu
            aria-hidden
            strokeWidth={1.6}
            className={cn(
              "absolute inset-0 size-6 transition-all duration-200 ease-out",
              open ? "rotate-90 opacity-0" : "rotate-0 opacity-100",
            )}
          />
          <X
            aria-hidden
            strokeWidth={1.6}
            className={cn(
              "absolute inset-0 size-6 transition-all duration-200 ease-out",
              open ? "rotate-0 opacity-100" : "-rotate-90 opacity-0",
            )}
          />
        </span>
      </button>

      {/*
        Cuelga del canto del header y a ancho de viewport. `inert` cerrado —no
        `hidden`, que cortaría la animación—: lo saca del tabulador y de los
        lectores de pantalla sin dejar de poder animarse.
      */}
      <div
        id={panelId}
        inert={!open}
        style={{ clipPath: revealFrom(open, PANEL_RADIUS) }}
        className={cn(
          "absolute top-full left-0 z-50 w-full bg-chrome-surface",
          "rounded-b-container transition-[clip-path] duration-300 ease-out",
        )}
      >
        {/* El menú puede pasar del alto de pantalla en móvil apaisado: se limita a
            la altura libre bajo el header y se desplaza dentro. La referencia es
            el alto completo del header, que ya no encoge con el scroll. */}
        <nav
          aria-label={t("header.navMobile")}
          className="max-h-[calc(100dvh-var(--spacing-header))] overflow-y-auto overscroll-contain p-4"
        >
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                {item.children ? (
                  <MobileNavSection
                    item={item}
                    open={section === item.href}
                    onToggle={() =>
                      setSection((current) =>
                        current === item.href ? null : item.href,
                      )
                    }
                    onNavigate={close}
                  />
                ) : (
                  <Link
                    href={item.href}
                    onClick={close}
                    className="flex h-12 items-center rounded-control px-4 text-base font-semibold text-neutral-900 transition-colors duration-150 hover:bg-chrome-hover"
                  >
                    {t(item.labelKey)}
                  </Link>
                )}
              </li>
            ))}
          </ul>

          <Button
            href={MAIN_ACTION.href}
            onClick={close}
            variant="success"
            size="lg"
            className="mt-4 h-12 w-full px-6 text-sm"
          >
            {t(MAIN_ACTION.labelKey)}
          </Button>
        </nav>
      </div>
    </div>
  );
};

interface MobileNavSectionProps {
  item: NavItem;
  open: boolean;
  onToggle: () => void;
  /** Cierra el panel entero al elegir un enlace del apartado. */
  onNavigate: () => void;
}

/**
 * Apartado con hijos, desplegable en el sitio.
 *
 * Igual que en escritorio, el disparador es un `<button>` y el enlace al apartado
 * va como primera entrada de la lista: un elemento que abre algo y además navega
 * deja sin saber qué va a pasar al pulsarlo.
 */
const MobileNavSection = ({
  item,
  open,
  onToggle,
  onNavigate,
}: MobileNavSectionProps) => {
  const listId = useId();
  const t = useT();

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={onToggle}
        className={cn(
          "flex h-12 w-full cursor-pointer items-center justify-between gap-2 rounded-control px-4",
          "text-base font-semibold text-neutral-900 transition-colors duration-150 hover:bg-chrome-hover",
          open && "bg-chrome-hover",
        )}
      >
        {t(item.labelKey)}
        <ChevronDown
          aria-hidden
          className={cn(
            "size-5 text-green-400 transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      {/*
        A diferencia del panel, aquí el recorte NO basta: el bloque conserva su
        alto y dejaría un hueco muerto bajo el apartado cerrado, empujando al
        resto del menú. `grid-template-rows` sí colapsa el hueco, y con `clip-path`
        encima el contenido se revela igual que en el panel en vez de aplastarse.
      */}
      <div
        className={cn(
          "grid transition-[grid-template-rows] duration-300 ease-out",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="overflow-hidden">
          <ul
            id={listId}
            inert={!open}
            style={{ clipPath: revealFrom(open) }}
            className="flex flex-col gap-1 py-1 pl-4 transition-[clip-path] duration-300 ease-out"
          >
            {item.children?.map((child) => (
              <li key={child.href}>
                <Link
                  href={child.href}
                  onClick={onNavigate}
                  className="flex h-11 items-center rounded-lg px-4 text-sm font-semibold text-neutral-600 transition-colors duration-150 hover:bg-chrome-hover hover:text-neutral-900"
                >
                  {t(child.labelKey)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
};
