"use client";

import {
  ChevronLeft,
  ChevronRight,
  Contrast,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/LocaleProvider";

/* ── Intención al abrir la barra recogida ───────────────────────────────────
   La muesca no puede abrirse porque el puntero le pase por encima de camino a
   otra cosa: es una barra que tapa contenido, y aparecer sin que nadie la haya
   pedido es peor que no estar. Pero exigir un clic desperdicia el gesto natural
   de acercarse a ella.

   Se combinan dos técnicas conocidas:

   - Una zona de tolerancia alrededor de la muesca —lo que en interfaces táctiles
     se llama "hit slop"—: no hace falta acertarle a 18px de ancho, basta con
     acercarse. Se mide por distancia al rectángulo, no con un elemento invisible
     encima: un rectángulo transparente de 40px pegado al borde derecho se comería
     los clics de lo que haya debajo.

   - El chequeo de `hoverIntent`: en vez de abrir al entrar, se comparan las
     coordenadas del puntero cada cierto intervalo, y solo se abre si entre dos
     lecturas se ha movido menos que el umbral —es decir, si ha frenado ahí—. Pasar
     de largo nunca frena; acercarse a propósito, sí.

   Los números son los del plugin original, que están medidos: 100ms de intervalo y
   6px de sensibilidad. */

/** Distancia al rectángulo de la muesca que ya cuenta como "cerca", en píxeles. */
const INTENT_TOLERANCE = 40;

/** Milisegundos entre lecturas de la posición del puntero. */
const INTENT_INTERVAL = 100;

/** Movimiento máximo entre dos lecturas para considerar que ha frenado, en px. */
const INTENT_SENSITIVITY = 6;

/** Distancia del punto al rectángulo. Cero si está dentro. */
const distanceToRect = (x: number, y: number, rect: DOMRect) =>
  Math.hypot(
    Math.max(rect.left - x, 0, x - rect.right),
    Math.max(rect.top - y, 0, y - rect.bottom),
  );

/**
 * Pasos de tamaño de letra, como multiplicador de la raíz.
 *
 * El recorrido es corto a propósito: la maquetación está medida en `rem`, así que
 * crece con el texto, pero pasado cierto punto las rejillas de tres columnas dejan
 * de caber. Para necesidades mayores está el zoom del navegador, que además reflowa
 * de otra manera. Aquí lo que se ofrece es el ajuste fino sin salir de la página.
 */
const SCALES = [0.9, 1, 1.125, 1.25];
const DEFAULT_SCALE = 1;

/** Clave de `localStorage`. La preferencia tiene que sobrevivir a la recarga. */
export const A11Y_STORAGE_KEY = "a11y-preferences";

/**
 * Cuándo hay sitio para la barra abierta. Debajo (móvil, tablet o apaisado bajo) nace
 * recogida: abierta tapa título y filtros. El script del layout usa la misma consulta.
 */
export const A11Y_ROOMY_QUERY = "(min-width: 1024px) and (min-height: 481px)";

interface Preferences {
  /**
   * Multiplicador, no el índice del paso: así el script que corre antes de pintar
   * no necesita conocer `SCALES`, y cambiar los pasos no invalida lo ya guardado.
   */
  scale: number;
  contrast: boolean;
  /** Última decisión explícita. Solo cuenta con sitio de sobra: debajo nace recogida. */
  collapsed: boolean;
}

/** Lo que pinta el componente: las preferencias más si la barra está recogida ahora. */
type View = Pick<Preferences, "scale" | "contrast" | "collapsed">;

const DEFAULTS: Preferences = {
  scale: DEFAULT_SCALE,
  contrast: false,
  collapsed: false,
};

const apply = ({ scale, contrast, collapsed }: View) => {
  const root = document.documentElement;

  root.style.setProperty("--text-scale", String(scale));
  if (contrast) root.dataset.contrast = "high";
  else delete root.dataset.contrast;
  // La posición de la barra la dicta este atributo, no una clase de React: así el
  // script previo a la pintura la deja bien puesta sin esperar a hidratar.
  root.toggleAttribute("data-a11y-collapsed", collapsed);
};

const read = (): Preferences => {
  try {
    const raw = localStorage.getItem(A11Y_STORAGE_KEY);
    if (!raw) return DEFAULTS;

    const parsed = JSON.parse(raw) as Partial<Preferences>;
    return {
      // El valor guardado viene de fuera del programa: se acepta solo si es uno de
      // los pasos que esta versión ofrece.
      scale:
        typeof parsed.scale === "number" && SCALES.includes(parsed.scale)
          ? parsed.scale
          : DEFAULTS.scale,
      contrast: parsed.contrast === true,
      collapsed: parsed.collapsed === true,
    };
  } catch {
    // `localStorage` puede lanzar —modo privado, almacenamiento bloqueado— y el
    // JSON puede estar corrupto. Sin preferencia legible, valores por defecto.
    return DEFAULTS;
  }
};

/** Paso siguiente en la dirección pedida, o el mismo si ya está en el extremo. */
const step = (scale: number, direction: -1 | 1) => {
  const current = SCALES.indexOf(scale);
  const index =
    (current === -1 ? SCALES.indexOf(DEFAULT_SCALE) : current) + direction;
  return SCALES[index] ?? scale;
};

/**
 * Cuánto se ha recorrido en cada dirección, de 0 a 100.
 *
 * Cada botón lleva su propia cuenta desde el tamaño normal: el de aumentar marca lo
 * que se ha subido y el de reducir lo que se ha bajado. En el tamaño normal los dos
 * están a cero, y cada uno llega a cien justo cuando se queda sin pasos —que es lo
 * que explica que se apague—.
 */
const progressOf = (scale: number) => {
  const origin = SCALES.indexOf(DEFAULT_SCALE);
  const index = SCALES.indexOf(scale);
  const offset = (index === -1 ? origin : index) - origin;

  const up = SCALES.length - 1 - origin;
  const down = origin;

  return {
    up: up === 0 ? 0 : (Math.max(0, offset) / up) * 100,
    down: down === 0 ? 0 : (Math.max(0, -offset) / down) * 100,
  };
};

/* ── Almacén ────────────────────────────────────────────────────────────────
   La preferencia no es estado de React: vive en `localStorage` y ya está aplicada
   al documento por el script que corre antes de pintar. El componente la lee de
   ahí con `useSyncExternalStore`, que es la forma de suscribirse a algo de fuera
   sin sincronizarlo a mano dentro de un efecto.

   `getSnapshot` devuelve siempre el mismo objeto mientras no haya cambios: si
   creara uno nuevo en cada llamada, React lo tomaría por un cambio y volvería a
   renderizar sin parar. */

let prefs: Preferences | null = null;
/** Apertura o cierre sin guardar (puntero, foco, móvil). `null`: manda la preferencia. */
let override: boolean | null = null;
let current: View | null = null;
const listeners = new Set<() => void>();

const roomy = () => window.matchMedia(A11Y_ROOMY_QUERY).matches;

const build = (): View => {
  prefs ??= read();
  const { scale, contrast, collapsed } = prefs;
  return { scale, contrast, collapsed: override ?? (roomy() ? collapsed : true) };
};

const getSnapshot = () => (current ??= build());

/** En el servidor no hay `localStorage`: valores normales y recogida, como en móvil. */
const SERVER_VIEW: View = { ...DEFAULTS, collapsed: true };
const getServerSnapshot = () => SERVER_VIEW;

const refresh = () => {
  current = build();
  apply(current);
  for (const listener of listeners) listener();
};

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  // Por si el script previo a la pintura no llegó a correr.
  apply(getSnapshot());

  // Otra pestaña puede cambiar la preferencia: `storage` solo llega a las demás,
  // nunca a la que escribió. Se recarga y se aplica para que las dos coincidan.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== A11Y_STORAGE_KEY) return;
    prefs = read();
    refresh();
  };
  window.addEventListener("storage", onStorage);

  // Al cruzar el umbral (girar el móvil) vuelve a mandar la regla por defecto.
  const mq = window.matchMedia(A11Y_ROOMY_QUERY);
  const onRoomy = () => {
    override = null;
    refresh();
  };
  mq.addEventListener("change", onRoomy);

  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
    mq.removeEventListener("change", onRoomy);
  };
};

const write = (changes: Partial<Preferences>) => {
  prefs = { ...(prefs ?? read()), ...changes };
  try {
    localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Sin almacenamiento la preferencia dura lo que la pestaña. Mejor eso que no
    // poder cambiarla.
  }
  refresh();
};

/** Recoge o abre sin guardar: es lo que hacen el puntero rondando y el foco. */
const peekBar = (collapsed: boolean) => {
  override = collapsed;
  refresh();
};

/**
 * Recoge o abre por un gesto explícito. Con sitio de sobra se guarda; en pantalla
 * estrecha no: abrirla una vez no debe dejarla tapando contenido en cada página.
 */
const setBar = (collapsed: boolean) => {
  if (roomy()) {
    override = null;
    write({ collapsed });
  } else peekBar(collapsed);
};

/**
 * Barra de accesibilidad: tamaño de letra y alto contraste.
 *
 * Vive en el layout, así que acompaña a todas las páginas y no se desmonta al
 * navegar —la preferencia no se pierde a mitad de la visita—. Queda fija al borde
 * derecho, centrada en vertical.
 *
 * Sus medidas van en píxeles y no en `rem`: la barra escala el tamaño de la raíz del
 * documento, y `rem` se mide contra esa raíz, así que crecía con lo que estaba
 * agrandando y sus botones se iban de la pantalla justo cuando más falta hacen.
 *
 * El estado se guarda en `localStorage` y se aplica antes de la primera pintura con
 * un script en el layout: quien necesita alto contraste no puede recibir un
 * parpadeo de la versión normal en cada carga.
 */
export const AccessibilityBar = () => {
  const t = useT();
  const preferences = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const { scale, contrast, collapsed } = preferences;
  const notch = useRef<HTMLButtonElement>(null);

  // Vigila la intención de abrir mientras está recogida, y solo entonces: si no
  // está recogida no hay nada que vigilar y el listener no debe existir.
  useEffect(() => {
    if (!collapsed) return;

    let latest: { x: number; y: number } | null = null;
    let previous: { x: number; y: number } | null = null;

    // Solo ratón: en táctil no hay puntero que ronde, y el toque ya abre.
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      latest = { x: event.clientX, y: event.clientY };
    };

    const check = () => {
      const rect = notch.current?.getBoundingClientRect();
      if (!latest || !rect) return;

      if (distanceToRect(latest.x, latest.y, rect) > INTENT_TOLERANCE) {
        // Fuera de la zona: se olvida la lectura anterior, o al volver a entrar se
        // compararía contra una posición vieja y abriría de golpe.
        previous = null;
        return;
      }

      const slowed =
        previous !== null &&
        Math.hypot(latest.x - previous.x, latest.y - previous.y) <
          INTENT_SENSITIVITY;

      if (slowed) peekBar(false);
      else previous = latest;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    const timer = window.setInterval(check, INTENT_INTERVAL);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.clearInterval(timer);
    };
  }, [collapsed]);

  const update = write;
  const progress = progressOf(scale);

  return (
    <>
      {/*
        Las dos piezas están siempre montadas y lo que cambia es su posición: para
        animar la entrada y la salida hace falta que exista el elemento que se mueve.
        Se desplazan fuera del viewport en vez de esconderse con `hidden`, que no
        interpola.

        `inert` en la que está fuera: la saca del tabulador y de los lectores de
        pantalla sin dejar de poder animarla. Sin eso se puede tabular hasta una
        barra invisible.

        La barra se recoge pulsando el chevron; bajo `lg` nace recogida. Y vuelve de
        tres maneras: rondando la muesca con el ratón —con el filtro de intención de
        arriba—, con el foco, o con un clic o un toque, que son gestos explícitos y no
        esperan a nada.
      */}
      <button
        ref={notch}
        type="button"
        inert={!collapsed}
        aria-expanded={false}
        aria-label={t("a11y.show")}
        title={t("a11y.tools")}
        onClick={() => setBar(false)}
        // Solo foco de teclado: con el ratón el clic ya abre, y abrir al enfocar lo
        // dejaba inerte antes de que el clic llegara a guardarse.
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) peekBar(false);
        }}
        data-site-chrome
        className={cn(
          "fixed top-1/2 right-0 z-30 -translate-y-1/2",
          "flex w-a11y-notch h-a11y-notch-height cursor-pointer items-center justify-center",
          // Zona táctil más ancha que la pestaña, sin ensanchar lo que se ve.
          "after:absolute after:inset-y-0 after:-left-3.5 after:right-0 after:content-['']",
          "rounded-l-control bg-accessibility-surface text-white",
          "shadow-[0_2px_10px_rgba(40,40,52,0.25)]",
          "transition-transform duration-300 ease-out",
          "translate-x-full [html[data-a11y-collapsed]_&]:translate-x-0",
        )}
      >
        <ChevronLeft aria-hidden className="size-4" strokeWidth={2} />
      </button>

      <div
        // `aria-label` sobre el grupo: sin nombre son cuatro botones sueltos y el
        // lector de pantalla no dice de qué van.
        role="group"
        data-site-chrome
        inert={collapsed}
        aria-label={t("a11y.tools")}
        className={cn(
          "fixed top-1/2 right-a11y-offset z-30 -translate-y-1/2",
          "flex w-a11y-bar flex-col items-center rounded-control",
          "gap-a11y-gap p-a11y-gap bg-accessibility-surface",
          "transition-transform duration-300 ease-out",
          // Recogida se va del todo: el ancho más la separación del borde.
          "translate-x-0 [html[data-a11y-collapsed]_&]:translate-x-a11y-hidden",
        )}
      >
        <Action
          icon={Contrast}
          label={
            t(contrast ? "a11y.contrastOff" : "a11y.contrastOn")
          }
          pressed={contrast}
          onClick={() => update({ contrast: !contrast })}
        />

        {/*
          Cada botón de zoom lleva su propia cuenta, no la del conjunto: el borde que
          se llena es el del botón que se está pulsando. En el contraste no va
          ninguno —es un interruptor, no un recorrido—.
        */}
        <Action
          icon={ZoomOut}
          label={t("a11y.textSmaller")}
          progress={progress.down}
          disabled={scale === SCALES[0]}
          onClick={() => update({ scale: step(scale, -1) })}
        />

        <Action
          icon={ZoomIn}
          label={t("a11y.textLarger")}
          progress={progress.up}
          disabled={scale === SCALES[SCALES.length - 1]}
          onClick={() => update({ scale: step(scale, 1) })}
        />

        <Action
          icon={ChevronRight}
          label={t("a11y.hide")}
          expanded
          onClick={() => setBar(true)}
        />

        {/*
          El borde que se llena no dice nada a quien no lo ve, así que el tamaño va
          también en texto. `role="status"` con `aria-live`: al pulsar los botones el
          lector de pantalla anuncia el valor nuevo (WCAG 1.4.1).
        */}
        <span role="status" aria-live="polite" className="sr-only">
          {t("a11y.textSize", { percent: Math.round(scale * 100) })}
        </span>
      </div>
    </>
  );
};

interface ActionProps {
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  /** Nombre accesible: los botones son solo icono. */
  label: string;
  onClick: () => void;
  pressed?: boolean;
  /** Marca el botón que recoge la barra, para anunciar que está desplegada. */
  expanded?: boolean;
  /** Parte del borde a rellenar, de 0 a 100. Sin valor, el botón no lo muestra. */
  progress?: number;
  disabled?: boolean;
}

const Action = ({
  icon: Icon,
  label,
  onClick,
  pressed,
  expanded,
  progress,
  disabled,
}: ActionProps) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    // `aria-pressed` solo en el que alterna y `aria-expanded` solo en el que
    // despliega: en los demás serían mentira, porque no tienen dos estados.
    aria-pressed={pressed}
    aria-expanded={expanded}
    title={label}
    // El borde se llena en sentido horario con fondos superpuestos, sin ningún
    // elemento extra: lo que rellena el botón se recorta a `padding-box` y el
    // degradado cónico ocupa `border-box`, así que solo asoma por la franja del
    // borde.
    //
    // Son DOS capas de relleno y no una: `glass-default` es translúcido, así que por
    // sí solo dejaba pasar el degradado y el interior del botón se teñía como si
    // también se estuviera llenando. Debajo va el azul de la barra, opaco, que corta
    // el degradado en seco — y el resultado se ve igual que el cristal sobre la barra
    // porque es exactamente eso.
    style={
      progress === undefined
        ? undefined
        : {
            background: [
              "linear-gradient(var(--color-glass-default), var(--color-glass-default)) padding-box",
              "linear-gradient(var(--color-accessibility-surface), var(--color-accessibility-surface)) padding-box",
              `conic-gradient(from 0deg, var(--color-surface) 0 ${progress}%, var(--color-glass-default) ${progress}% 100%) border-box`,
            ].join(", "),
          }
    }
    className={cn(
      "flex size-a11y-action shrink-0 items-center justify-center rounded-lg",
      "text-accessibility-icon backdrop-blur-[8px]",
      "transition-[background-color,opacity,filter] duration-150",
      "not-disabled:cursor-pointer disabled:opacity-40",
      progress === undefined
        ? [
            "bg-glass-default",
            "not-disabled:hover:bg-glass-default/60",
            pressed && "bg-white/90 text-neutral-900",
          ]
        : [
            // El borde transparente deja ver el degradado de debajo. El realce del
            // ratón va por `brightness` y no por color de fondo: el fondo lo ocupa
            // el degradado, y una clase de color lo taparía.
            "border-2 border-transparent",
            "not-disabled:hover:brightness-125",
          ],
    )}
  >
    {/* Trazo por encima del 1.3 del diseño: con los botones a 40px, el original se
        quedaba fino y los iconos perdían presencia contra el azul. */}
    <Icon aria-hidden className="size-a11y-icon" strokeWidth={1.8} />
  </button>
);
