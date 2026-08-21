"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/LocaleProvider";
import { lockBodyScroll } from "@/lib/scrollLock";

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
 * Recorrido mínimo, en píxeles, para que un arrastre cuente como pasar de foto.
 * Por debajo de esto no se distingue de un toque con la mano poco firme, y pasar
 * de foto sin querer en un visor es más molesto que un gesto que no responde.
 */
const SWIPE_THRESHOLD = 48;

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
  /** Punto donde empezó el arrastre en curso, o nulo si no hay ninguno. */
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const open = index !== null;

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;

    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  }, [open]);

  // `showModal()` deja inerte el resto de la página, pero en iOS el documento de
  // fondo sigue desplazándose al arrastrar, y con él se va el visor. El bloqueo
  // es compartido: el menú móvil también lo pide, y si cada uno guardase y
  // restaurase el estilo por su cuenta el que cerrase primero desbloquearía al
  // otro.
  useEffect(() => {
    if (!open) return;
    return lockBodyScroll();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      aria-label={label}
      // `close` cubre también Escape y el cierre nativo, así que el estado no se
      // queda desincronizado con el diálogo.
      onClose={onClose}
      // Un toque en el backdrop tiene al diálogo como objetivo, no al contenedor
      // interior, que no llega a cubrirlo. El cierre al pulsar fuera se
      // comprueba también aquí para que el backdrop cierre igual que el hueco.
      onClick={(event) => {
        if (event.target === dialog.current) onClose();
      }}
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
          // El cierre al pulsar fuera se comprueba por descarte y no por
          // igualdad con este nodo: el contenido se estira hasta llenar la fila,
          // así que el objetivo del toque casi nunca era este contenedor y el
          // hueco a los lados de la foto no cerraba nada. Todo lo que deba
          // sobrevivir al toque se marca con `data-lightbox-keep`.
          onClick={(event) => {
            if (!(event.target instanceof Element)) return;
            if (event.target.closest("[data-lightbox-keep]")) return;
            onClose();
          }}
          className="relative flex h-full w-full flex-col items-center justify-center gap-4 p-4 md:gap-6 md:p-10"
        >
          <button
            type="button"
            data-lightbox-keep
            onClick={onClose}
            aria-label={t("action.close")}
            // Por encima del contenido: la fila de la foto viene después en el
            // documento y, sin esto, se pintaba sobre el botón y absorbía el toque.
            className="absolute top-4 right-4 z-10 flex size-10 items-center justify-center rounded-full bg-surface text-neutral-900 transition-colors hover:bg-surface-muted"
          >
            <X aria-hidden className="size-5" />
          </button>

          {/*
            Dos cajas y no una. La exterior ocupa la fila entera y queda sin
            marcar, así que el hueco a los lados de la foto cierra el visor. La
            interior se ciñe al contenido y sí está protegida: es la foto con su
            pie, lo único que un toque no debe cerrar.

            `min-h-0` es lo que permite que la foto se encoja: sin él un hijo
            flexible no baja de su tamaño de contenido y empujaba los controles
            fuera de la pantalla en móvil.
          */}
          <div className="flex min-h-0 w-full flex-1 items-center justify-center">
            {/*
              El gesto se escucha en la foto y no en todo el visor: arrastrar
              sobre los controles o sobre el fondo no debería pasar de imagen.
              Va con Pointer Events y no con los de táctil, así también funciona
              con un lápiz. Es una adición, no un reemplazo: las flechas y el
              teclado siguen siendo la vía accesible.
            */}
            <div
              data-lightbox-keep
              onPointerDown={(event) => {
                // El ratón arrastra para seleccionar, no para pasar de foto.
                if (event.pointerType === "mouse") return;
                swipeStart.current = { x: event.clientX, y: event.clientY };
              }}
              onPointerUp={(event) => {
                const start = swipeStart.current;
                swipeStart.current = null;
                if (!start || count < 2) return;

                const dx = event.clientX - start.x;
                const dy = event.clientY - start.y;

                if (Math.abs(dx) < SWIPE_THRESHOLD) return;
                // Más vertical que horizontal: el dedo iba a otra cosa.
                if (Math.abs(dx) <= Math.abs(dy)) return;

                if (dx < 0) onNext();
                else onPrev();
              }}
              // El navegador se queda el gesto si decide que es un desplazamiento
              // o un zoom; en ese caso no llega el `pointerup` y hay que soltar
              // el punto de partida, o el siguiente toque lo tomaría por su fin.
              onPointerCancel={() => {
                swipeStart.current = null;
              }}
              className="flex max-h-full min-h-0 min-w-0 items-center justify-center"
            >
              {children}
            </div>
          </div>

          {/*
            Los controles van debajo de la foto, no sobre ella: en móvil las
            flechas ancladas a los lados se solapaban con la imagen y competían
            por el toque con el propio contenido. Abajo y en una sola fila se
            alcanzan con el pulgar y no tapan lo que se está mirando.
          */}
          {count > 1 && (
            <div
              data-lightbox-keep
              className="flex shrink-0 items-center gap-4"
            >
              <LightboxArrow direction="prev" onClick={onPrev} />

              {/* Indicador de posición, no control: la navegación son las flechas
                  y el teclado. Oculto para lectores de pantalla, que ya reciben
                  la posición en el pie de la diapositiva. */}
              {count <= MAX_DOTS && (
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

              <LightboxArrow direction="next" onClick={onNext} />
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
}

/** Control de navegación de la fila inferior. */
const LightboxArrow = ({ direction, onClick }: LightboxArrowProps) => {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "prev" ? "Foto anterior" : "Foto siguiente"}
      // Más pequeño que cuando iba sobre la foto: en la fila de controles no
      // compite con la imagen, y sigue por encima del mínimo de 40px de toque.
      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface text-neutral-900 transition-colors hover:bg-surface-muted"
    >
      <Icon aria-hidden className="size-5" />
    </button>
  );
};
