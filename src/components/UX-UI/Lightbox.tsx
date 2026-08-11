"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/LocaleProvider";

interface LightboxProps {
  /** Índice abierto, o `null` con el visor cerrado. */
  index: number | null;
  /** Cuántas diapositivas hay cargadas. */
  count: number;
  onClose: () => void;
  /**
   * Navegación. La decide quien usa el visor, no el visor: al llegar al final
   * puede hacer falta pedir otra página antes de avanzar.
   */
  onPrev: () => void;
  onNext: () => void;
  /** Contenido de la diapositiva. Se pide solo el índice abierto. */
  children: ReactNode;
  /** Nombre del visor para lectores de pantalla. */
  label: string;
}

/** Con más puntos que esto, la fila deja de ser legible y se oculta. */
const MAX_DOTS = 16;

/**
 * Visor a pantalla completa.
 *
 * Es un `<dialog>` nativo abierto con `showModal()`, no un `div` con posición
 * fija. Eso trae gratis y bien hecho lo que un visor a medida siempre implementa
 * a medias: foco atrapado dentro, cierre con Escape, resto de la página inerte
 * para lectores de pantalla, bloqueo del scroll de fondo y devolución del foco al
 * elemento que lo abrió.
 *
 * Solo se monta la diapositiva abierta: mantener todas en el DOM obligaría a
 * `next/image` a descargar cada versión grande.
 *
 * La animación de apertura y cierre vive en `globals.css` (clase `lightbox`):
 * animar un elemento que entra y sale de `display: none` necesita
 * `@starting-style` y `allow-discrete`, que no se expresan con clases.
 */
export const Lightbox = ({
  index,
  count,
  onClose,
  onPrev,
  onNext,
  children,
  label,
}: LightboxProps) => {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const open = index !== null;

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;

    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      aria-label={label}
      // `close` cubre también Escape y el cierre nativo, así que el estado no se
      // queda desincronizado con el diálogo.
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") onPrev();
        if (event.key === "ArrowRight") onNext();
      }}
      className={cn(
        "lightbox m-0 h-full max-h-none w-full max-w-none bg-transparent p-0",
        "backdrop:bg-neutral-900/80 backdrop:backdrop-blur-sm",
      )}
    >
      {open && (
        <div
          ref={surface}
          // El cierre al pulsar fuera se detecta aquí y no en el `<dialog>`: este
          // contenedor ocupa todo el diálogo, así que el objetivo del clic nunca
          // llegaba a ser el diálogo. Comparar con este nodo distingue "fuera del
          // contenido" de un clic en la foto o en un control.
          onClick={(event) => {
            if (event.target === surface.current) onClose();
          }}
          className="flex h-full w-full flex-col items-center justify-center gap-6 p-4 md:p-10"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label={t("action.close")}
            className="absolute top-4 right-4 flex size-10 items-center justify-center rounded-full bg-surface text-neutral-900 transition-colors hover:bg-surface-muted"
          >
            <X aria-hidden className="size-5" />
          </button>

          {/*
            Las flechas van posicionadas contra esta fila, no dentro de su flujo.
            En flujo se apoyaban en el borde de la foto, así que cada diapositiva
            las movía a un sitio distinto según lo ancha que fuera: para pasar
            fotos hay que perseguir el botón. Ancladas a los lados del visor se
            quedan quietas, que es lo que se espera de un control de navegación.
          */}
          <div className="pointer-events-none relative flex w-full flex-1 items-center justify-center">
            {count > 1 && (
              <LightboxArrow
                direction="prev"
                onClick={onPrev}
                className="absolute top-1/2 left-0 -translate-y-1/2 md:left-2"
              />
            )}

            {/* `pointer-events` se apaga en la fila y se reactiva aquí: así el
                hueco a los lados de la foto sigue cerrando el visor. */}
            <div className="pointer-events-auto flex h-full max-h-full min-w-0 items-center justify-center">
              {children}
            </div>

            {count > 1 && (
              <LightboxArrow
                direction="next"
                onClick={onNext}
                className="absolute top-1/2 right-0 -translate-y-1/2 md:right-2"
              />
            )}
          </div>

          {/* Indicador de posición, no control: la navegación son las flechas y
              el teclado. Oculto para lectores de pantalla, que ya reciben la
              posición en el pie de la diapositiva. */}
          {count > 1 && count <= MAX_DOTS && (
            <div aria-hidden className="flex items-center gap-2">
              {Array.from({ length: count }, (_, dot) => (
                <span
                  key={dot}
                  className={cn(
                    "h-2 rounded-full transition-all duration-200",
                    dot === index ? "w-6 bg-surface" : "w-2 bg-surface/40",
                  )}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
};

interface LightboxArrowProps {
  direction: "prev" | "next";
  onClick: () => void;
  /** Anclaje contra la fila del visor. */
  className?: string;
}

const LightboxArrow = ({ direction, onClick, className }: LightboxArrowProps) => {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "prev" ? "Foto anterior" : "Foto siguiente"}
      className={cn(
        "pointer-events-auto z-10 flex size-12 shrink-0 items-center justify-center rounded-full bg-surface text-neutral-900 transition-colors hover:bg-surface-muted",
        className,
      )}
    >
      <Icon aria-hidden className="size-6" />
    </button>
  );
};
