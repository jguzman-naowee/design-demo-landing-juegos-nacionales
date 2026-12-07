"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import { isEntryActive, isNavItemActive } from "./navActive";
import { type NavItem, ocultaAttr } from "./navigation";

/**
 * Enlace del menú con submenú desplegable.
 *
 * Es un patrón de "disclosure": un botón que muestra u oculta una lista de
 * enlaces. No usa `role="menu"`/`menuitem` a propósito — esos roles prometen la
 * navegación por flechas de un menú de aplicación, y aquí son enlaces normales
 * que se recorren con el tabulador.
 *
 * Se abre con clic, con teclado y —solo en ratón— al pasar por encima. En táctil
 * el `hover` no existe y un menú que se abre al roce es una trampa, así que ahí
 * manda el clic.
 *
 * El disparador es un `<button>` que no navega: un elemento que abre algo y además
 * navega deja al usuario sin saber qué va a pasar al pulsarlo.
 */
export const NavDropdown = ({ item }: { item: NavItem }) => {
  const t = useT();
  const pathname = usePathname();
  const active = isNavItemActive(item, pathname);
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={container}
      // `h-full`: el bloque mide el alto de la fila del header, así que el
      // desplegable cuelga de su borde inferior en vez de flotar bajo el botón.
      className="relative flex h-full items-center"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setOpen(false);
      }}
      // El foco saliendo del bloque cierra: al tabular fuera, el submenú no debe
      // quedarse abierto tapando la página.
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          setOpen(false);
        }
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((current) => !current)}
        className={cn(
          "inline-flex h-12 cursor-pointer items-center gap-2 rounded-control px-2 text-base whitespace-nowrap xl:px-4 text-neutral-900 transition-colors duration-150 hover:bg-chrome-hover",
          active ? "font-extrabold" : "font-semibold",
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
        Dos capas para que el submenú parezca salir de dentro del header:

        - la exterior recorta (`overflow-hidden`) y anima su alto de `0fr` a `1fr`
          con `grid-template-rows`. Es la forma de animar "hasta el alto que
          ocupe el contenido" sin fijar un número a mano;
        - la lista se desliza dentro de ese recorte desde `-translate-y-2`, así
          asoma desde debajo del header en vez de aparecer ya colocada.

        Cerrado no se usa `hidden` —cortaría la animación— sino `inert`, que
        además de quitarlo del tabulador lo oculta a los lectores de pantalla.
      */}
      {/*
        Capa de posición: cuelga del canto del header y mide lo que mida el
        submenú (`w-max`). No recorta, así que es la que puede llevar las cuñas de
        empalme en sus laterales, alineadas con los bordes reales del panel.

        `pointer-events-none` cerrada, y esto NO es un detalle: esta capa existe
        siempre y ocupa el rectángulo entero del submenú justo debajo del botón.
        El panel de dentro sí es `inert`, pero eso lo saca a él del hit-testing,
        no a este contenedor —así que el puntero lo alcanzaba a él—. Como es hijo
        del bloque que escucha `onPointerEnter`, el evento burbujeaba y el menú se
        abría con solo pasar por debajo del botón, sin haberlo tocado.
      */}
      <div
        className={cn(
          "absolute top-full left-0 z-50 w-max min-w-56",
          // drop-shadow en el contenedor: el clip-path del panel recorta su propio box-shadow.
          // El recorte arriba (inset 0) deja la sombra solo a los lados y hacia abajo.
          open &&
            "[clip-path:inset(0_-40px_-60px_-40px)] drop-shadow-[0_14px_18px_rgba(20,24,50,0.38)]",
          !open && "pointer-events-none",
        )}
      >
        {/*
          Esquinas invertidas: en vez de redondear hacia dentro —que dejaría dos
          muescas contra el header—, dos cuñas del color del fondo curvan hacia
          fuera y empalman el canto del header con el del submenú.
        */}
        <InvertedCorner side="left" visible={open} />
        <InvertedCorner side="right" visible={open} />

        {/* Sombra solo hacia abajo (spread negativo): hacia arriba dibujaba costura con el header. */}

        <div
          id={menuId}
          inert={!open}
          // El despliegue es un recorte que se abre de arriba abajo, no una altura
          // animada: `grid-template-rows` con unidades `fr` no interpola en todos
          // los navegadores, y donde no lo hace el submenú aparecía y desaparecía
          // de golpe. `clip-path` anima igual en los dos sentidos y en todos, y no
          // necesita conocer el alto del contenido.
          //
          // El panel flota sobre la página, así que recortarlo en vez de encogerlo
          // no mueve nada de la maquetación.
          // El propio recorte lleva el radio (`round`): con un `inset` recto, el
          // borde inferior salía en ángulo durante toda la animación y solo se
          // redondeaba al terminar, cuando el `border-radius` del elemento volvía
          // a ser el límite visible.
          style={{
            clipPath: open
              ? `inset(0 round 0 0 ${PANEL_RADIUS}px ${PANEL_RADIUS}px)`
              : `inset(0 0 100% 0 round 0 0 ${PANEL_RADIUS}px ${PANEL_RADIUS}px)`,
          }}
          className={cn(
            "overflow-hidden bg-chrome-surface",
            "rounded-b-container transition-[clip-path] duration-200 ease-out",
          )}
        >
          <ul
            className={cn(
              "p-2 transition-transform duration-200 ease-out",
              open ? "translate-y-0" : "-translate-y-2",
            )}
          >
            {item.children?.map((child) => {
              const current = isEntryActive(pathname, child);
              return (
                <li
                  key={child.href}
                  className="border-b border-border-soft last:border-b-0"
                  data-etapa-oculta={ocultaAttr(child.ocultaEn)}
                >
                  <Link
                    href={child.href}
                    onClick={() => setOpen(false)}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 flex-col justify-center rounded-lg px-4 py-2.5 text-sm text-neutral-900 transition-colors duration-150 hover:bg-chrome-hover",
                      current ? "font-extrabold" : "font-semibold",
                    )}
                  >
                    {t(child.labelKey)}
                    {child.hintKey && (
                      <span className="mt-0.5 text-xs font-normal text-neutral-600">
                        {t(child.hintKey)}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
};

/** Radio de la curva de empalme, en px. */
const CORNER = 12;

/**
 * Radio inferior del panel, en px. Es el mismo valor que `--radius-container`; se
 * repite aquí porque el recorte animado lo necesita como número.
 */
const PANEL_RADIUS = 20;

/** Duración de la cuña al entrar y al salir, en ms. */
const CORNER_IN = 90;
const CORNER_OUT = 400;

interface InvertedCornerProps {
  side: "left" | "right";
  visible: boolean;
}

/**
 * Cuña con la curva invertida que une el header con el submenú.
 *
 * Se dibuja con un degradado radial: el círculo queda transparente y el resto de
 * la caja se pinta del color del fondo, así que lo que se ve es el hueco entre el
 * círculo y la esquina — una curva cóncava.
 *
 * Aparece deslizándose, no con opacidad: la caja exterior recorta y la cuña entra
 * desde arriba, igual que el panel. Con un fundido se notaba que era otra pieza.
 *
 * `aria-hidden`: es relleno visual, no contenido.
 */
const InvertedCorner = ({ side, visible }: InvertedCornerProps) => (
  <span
    aria-hidden
    style={{
      width: CORNER,
      height: CORNER,
      [side === "left" ? "right" : "left"]: "100%",
    }}
    className="pointer-events-none absolute top-0 overflow-hidden"
  >
    <span
      style={{
        background: `radial-gradient(circle ${CORNER}px at ${
          side === "left" ? "0" : "100%"
        } 100%, transparent ${CORNER - 0.5}px, var(--color-chrome-surface) ${CORNER}px)`,
        // Duración distinta por sentido: entra deprisa —recorre 12px frente a los
        // ~60 del panel, y con la misma duración parecía arrastrada— pero sale
        // acompañando al panel. Con la salida igual de rápida, la cuña se
        // esfumaba de golpe y era lo que se notaba raro al quitar el ratón.
        transitionDuration: visible ? `${CORNER_IN}ms` : `${CORNER_OUT}ms`,
      }}
      className={cn(
        "block size-full transition-transform ease-out",
        visible ? "translate-y-0" : "-translate-y-full",
      )}
    />
  </span>
);
