"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/shared/components/EmptyState";
import { VENUE_LEVELS, type VenueLevel } from "../data";

export interface SedeItem {
  slug: string;
  name: string;
  initials: string;
  /** Enlace al mapa de la sede (el departamento). */
  mapHref: string;
  stageCount: number;
  level: VenueLevel;
  hasFlag?: boolean;
  /** Solo en las alternas: el deporte que las justifica. */
  sports?: string[];
}

interface SedesExplorerProps {
  sedes: SedeItem[];
  /** Escenarios de cada sede, ya pintados por el servidor. */
  panels: Record<string, ReactNode>;
  /** Sede abierta cuando la URL no dice otra. */
  defaultSlug: string;
}

/**
 * Cuánto se achica y se apaga una bandera según su distancia a la central. Más
 * allá de la última entrada desaparece del todo: así no se amontonan once
 * banderas y el borde se degrada solo.
 */
const FALLOFF = [
  { scale: 1, opacity: 1 },
  { scale: 0.74, opacity: 0.7 },
  { scale: 0.54, opacity: 0.38 },
  { scale: 0.4, opacity: 0.14 },
];

/**
 * Desplazamiento del centro de la bandera a `k` lugares de la central, en
 * unidades del ancho `--w` más `b` separaciones `--gap`. Se suma el ancho real
 * (ya achicado) de cada bandera del camino, así el hueco entre una y otra es
 * siempre el mismo aunque midan distinto. Más allá de la última entrada de
 * `FALLOFF` las banderas ya están apagadas y siguen con su último tamaño.
 */
const shiftOf = (k: number) => {
  const scaleAt = (n: number) => FALLOFF[Math.min(n, FALLOFF.length - 1)].scale;
  let a = 0;
  for (let n = 1; n <= k; n += 1) a += (scaleAt(n - 1) + scaleAt(n)) / 2;
  return { a, b: k };
};

/** Arrastre mínimo, en px, para que cuente como «pasar a la siguiente». */
const SWIPE_PX = 40;

/**
 * Sedes y escenarios en una sola pieza.
 *
 * Las banderas forman un carrusel: la central es la sede elegida y va más grande;
 * las que se alejan se achican y se degradan. Arriba van los controles. Debajo,
 * con animación, salen los escenarios de la sede central.
 *
 * Se maneja con los botones, con las flechas del teclado, tocando una bandera o
 * arrastrando. La sede central se refleja en la URL (`?sede=`) sin recargar la
 * página, así que el enlace se puede compartir.
 *
 * Los escenarios llegan como `ReactNode` ya pintados: la tarjeta es de servidor y
 * un componente de cliente no puede importarla, pero sí recibirla como hija.
 */
export const SedesExplorer = ({
  sedes,
  panels,
  defaultSlug,
}: SedesExplorerProps) => {
  const t = useT();
  const requested = useSearchParams().get("sede");
  const [index, setIndex] = useState(() => {
    const found = sedes.findIndex(
      (sede) => sede.slug === (requested ?? defaultSlug),
    );
    return Math.max(found, 0);
  });
  const dragStart = useRef<number | null>(null);
  const swiped = useRef(false);
  const current = sedes[index];
  const total = sedes.length;

  useEffect(() => {
    // `replaceState` y no el router: cambiar de sede no necesita volver a pedir
    // la página, solo dejar la URL al día.
    const url = new URL(window.location.href);
    url.searchParams.set("sede", current.slug);
    window.history.replaceState(window.history.state, "", url);
  }, [current.slug]);

  // En círculo: tras la última sede vuelve la primera, y al revés.
  const go = (next: number) => setIndex(((next % total) + total) % total);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowLeft") go(index - 1);
    else if (event.key === "ArrowRight") go(index + 1);
    else return;
    event.preventDefault();
  };

  return (
    <>
      {/* Franja alta para que la sombra de la central no se corte (el recorte
          lateral del degradado también recorta en vertical); el texto de debajo
          sube con `-mb-10` para no dejar aire. */}
      <div className="relative -mb-10 [--w:9rem] [--gap:0.75rem] sm:[--w:14rem] sm:[--gap:1.25rem]">
        {/* Carrusel. Las banderas se colocan por su distancia a la central:
          `--step` es la separación entre centros y cambia con el ancho de la
          pantalla. El degradado de los bordes es una máscara, no un velo, para
          que funcione sobre cualquier fondo. */}
        <div
          role="group"
          aria-roledescription="carrusel"
          aria-label={t("venues.carousel")}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onPointerDown={(event) => {
            dragStart.current = event.clientX;
            swiped.current = false;
          }}
          onPointerUp={(event) => {
            if (dragStart.current === null) return;
            const delta = event.clientX - dragStart.current;
            dragStart.current = null;
            swiped.current = Math.abs(delta) > SWIPE_PX;
            if (swiped.current) go(index + (delta < 0 ? 1 : -1));
          }}
          onClickCapture={(event) => {
            // El clic que cierra un arrastre no abre el mapa ni elige bandera.
            if (!swiped.current) return;
            swiped.current = false;
            event.preventDefault();
            event.stopPropagation();
          }}
          onPointerCancel={() => {
            dragStart.current = null;
          }}
          className="relative h-40 touch-pan-y overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_18%,black_82%,transparent)] outline-offset-4 select-none sm:h-56"
        >
          {sedes.map((sede, position) => {
            // Distancia con signo a la central, por el camino corto del círculo:
            // con 11 sedes va de −5 a 5, así que hay banderas a los dos lados
            // siempre. La que pasa de un extremo al otro lo hace ya apagada.
            const half = Math.floor(total / 2);
            const offset =
              ((((position - index + half) % total) + total) % total) - half;
            const far = Math.abs(offset) >= FALLOFF.length;
            const { scale, opacity } = far
              ? { scale: FALLOFF[FALLOFF.length - 1].scale, opacity: 0 }
              : FALLOFF[Math.abs(offset)];
            const active = offset === 0;

            const { a: shiftA, b: shiftB } = shiftOf(Math.abs(offset));
            const sign = offset < 0 ? -1 : 1;
            const shift = `calc(var(--w) * ${sign * shiftA} + var(--gap) * ${sign * shiftB})`;

            return (
              <div
                key={sede.slug}
                style={{
                  width: "var(--w)",
                  marginLeft: "calc(var(--w) / -2)",
                  transform: `translateX(${shift})`,
                  opacity,
                  zIndex: FALLOFF.length - Math.abs(offset),
                }}
                className={cn(
                  "absolute top-3 left-1/2 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                  far && "pointer-events-none invisible",
                )}
              >
                {/* Toda la bandera es pulsable, sin iconos. Las que no están al
                    centro la traen al centro; la central abre el mapa del
                    departamento en una pestaña nueva. */}
                {(() => {
                  // Sin arrastre nativo: si no, el ratón se lleva el enlace en vez de girar el carrusel.
                  const common = {
                    draggable: false,
                    style: { transform: `scale(${scale})` },
                    className: cn(
                      "block w-full origin-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                      "cursor-pointer",
                    ),
                  };
                  /* La bandera llena el recuadro (`cover`): las de negocio vienen
                    en proporciones distintas y se recortan por el centro a 3:2.
                    Las iniciales van detrás: si el archivo falta, queda la
                    abreviatura y no un hueco. Decorativa (`alt=""`): el nombre
                    va debajo. */
                  const flag = (
                    <span
                      className={cn(
                        "relative flex aspect-3/2 w-full items-center justify-center overflow-hidden rounded-container border bg-surface font-display text-lg font-bold text-brand-primary transition-shadow duration-500",
                        active
                          ? "border-green-500 shadow-[0_14px_32px_rgba(40,40,52,0.22)]"
                          : "border-border-soft",
                      )}
                    >
                      {sede.initials}
                      {sede.hasFlag !== false && (
                        <Image
                          src={`/images/sedes/${sede.slug}.png`}
                          alt=""
                          width={320}
                          height={214}
                          sizes="224px"
                          draggable={false}
                          className="absolute inset-0 size-full bg-surface object-cover"
                        />
                      )}
                    </span>
                  );
                  return active ? (
                    <a
                      {...common}
                      href={sede.mapHref}
                      target="_blank"
                      rel="noreferrer"
                      tabIndex={-1}
                      aria-label={t("place.openMap", { place: sede.name })}
                    >
                      {flag}
                    </a>
                  ) : (
                    <button
                      {...common}
                      type="button"
                      tabIndex={-1}
                      aria-label={t("venues.show", { place: sede.name })}
                      onClick={() => go(position)}
                    >
                      {flag}
                    </button>
                  );
                })()}

                {/* Nombre de cada bandera, también de las que no están elegidas.
                    Va fuera del botón que se achica para no encogerse con ella:
                    se coloca justo bajo el borde de su bandera ya reducida
                    (alto de la bandera = 2/3 del ancho; se achica desde el
                    centro) y mide lo que ella más un hueco. La elegida lo lleva
                    abajo, grande, así que aquí se omite. */}
                {!active && (
                  <span
                    aria-hidden
                    style={{
                      top: `calc(var(--w) * ${(1 + scale) / 3} + 0.4rem)`,
                      width: `calc(var(--w) * ${scale} + var(--gap))`,
                    }}
                    className="pointer-events-none absolute left-1/2 -translate-x-1/2 text-center text-[10px] leading-3 font-semibold tracking-label text-balance text-neutral-900 uppercase transition-[top,width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none sm:text-xs sm:leading-4"
                  >
                    {sede.name}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Controles, a los lados y a la altura de la bandera central: el contenedor
            mide lo mismo que ella (2/3 de `--w`) y arranca donde ella. */}
        <div
          style={{ top: "0.75rem", height: "calc(var(--w) * 2 / 3)" }}
          className="pointer-events-none absolute right-0 left-0 z-20 flex items-center justify-between px-1 sm:px-4"
        >
          <ArrowButton label={t("venues.prev")} onClick={() => go(index - 1)}>
            <ChevronLeft aria-hidden className="size-5" />
          </ArrowButton>
          <ArrowButton label={t("venues.next")} onClick={() => go(index + 1)}>
            <ChevronRight aria-hidden className="size-5" />
          </ArrowButton>
        </div>
        <p aria-live="polite" className="sr-only">
          {t("venues.counter", { n: index + 1, total: total })}
        </p>
      </div>

      {/* Sede central: nombre y cuántos escenarios tiene. Al cambiar, entra de
          nuevo (`key`). */}
      <div
        key={current.slug}
        className="animate-fade-up relative z-10 flex flex-col items-center gap-1.5 text-center"
      >
        <p className="text-xs font-semibold tracking-label text-neutral-600 uppercase">
          {t(`venues.levelOne.${current.level}`)}
        </p>
        <h2 className="font-display text-xl leading-6 font-bold text-neutral-900">
          {current.name}
        </h2>
        {current.sports && (
          <p className="text-sm text-neutral-600">
            {t("venues.alternaFor", { sports: current.sports.join(", ") })}
          </p>
        )}
        <p className="rounded-full bg-green-500/15 px-3 py-0.5 text-xs font-semibold text-neutral-900">
          {current.stageCount === 0
            ? t("venues.stagesSoon", { place: current.name })
            : current.stageCount === 1
              ? t("venues.stagesCountOne")
              : t("venues.stagesCount", { n: current.stageCount })}
        </p>
      </div>

      {/* Escenarios de la sede central. */}
      {current.stageCount > 0 && (
        <section
          key={`panel-${current.slug}`}
          aria-label={t("venues.stagesIn", { place: current.name })}
          className="mt-10"
        >
          {panels[current.slug]}
        </section>
      )}

      {/* Las sedes por nivel. Cada nivel conserva su encabezado aunque no tenga sedes. */}
      <div className="mt-14 flex flex-col gap-8">
        {VENUE_LEVELS.map((level) => {
          const items = sedes.filter((sede) => sede.level === level);
          return (
            <section key={level} aria-labelledby={`nivel-${level}`}>
              <h2
                id={`nivel-${level}`}
                className="font-display text-title-lg font-bold text-neutral-900"
              >
                {t(`venues.level.${level}`)}
              </h2>
              {items.length === 0 ? (
                <EmptyState className="mt-4" message={t("venues.levelEmpty")} />
              ) : (
                <ul className="mt-4 flex list-none flex-wrap gap-3">
                  {items.map((sede) => (
                    <li key={sede.slug}>
                      <button
                        type="button"
                        aria-pressed={sede.slug === current.slug}
                        onClick={() => go(sedes.indexOf(sede))}
                        className={cn(
                          "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold text-neutral-900 transition-colors hover:border-green-500",
                          sede.slug === current.slug
                            ? "border-green-500 bg-green-500/15"
                            : "border-border-soft bg-surface",
                        )}
                      >
                        {sede.name}
                        {sede.sports && (
                          <span className="font-normal text-neutral-600">
                            · {sede.sports.join(", ")}
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
};

const ArrowButton = ({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    aria-label={label}
    onClick={onClick}
    className="pointer-events-auto flex size-11 items-center justify-center rounded-full border border-border-soft bg-surface shadow-sm text-neutral-900 transition-all duration-150 hover:border-green-500 hover:bg-green-500 hover:text-white active:scale-95 motion-reduce:active:scale-100"
  >
    {children}
  </button>
);
