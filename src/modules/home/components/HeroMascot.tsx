"use client";

import Image from "next/image";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Pose = "base" | "guino" | "saludo";
type Gesture = Exclude<Pose, "base">;

const POSES: Pose[] = ["base", "guino", "saludo"];

/** Guion en bucle: [pose, milisegundos en ella]. Vuelve siempre a la base entre gestos. */
const SCRIPT: [Pose, number][] = [
  ["base", 3400],
  ["guino", 1300],
  ["base", 3800],
  ["saludo", 2200],
];

const GESTURE_MS: Record<Gesture, number> = { guino: 1300, saludo: 2200 };

/** Duración total del cambio y el instante del corte: el pico del agachado. */
const MORPH_MS = 560;
const SWAP_AT = 125;

/**
 * Anticipación (se agacha) → corte seco en el pico → estira y asienta con
 * rebote. Nunca hay dos poses a la vez: el movimiento disimula el salto.
 */
const SQUASH: Keyframe[] = [
  { transform: "translateY(0) scale(1, 1)", easing: "cubic-bezier(.5,0,.9,.5)" },
  { transform: "translateY(0.8%) scale(1.035, 0.955)", offset: 0.22, easing: "cubic-bezier(.2,.8,.3,1)" },
  { transform: "translateY(-1.8%) scale(0.985, 1.03)", offset: 0.55, easing: "ease-in-out" },
  { transform: "translateY(0.3%) scale(1.006, 0.994)", offset: 0.8, easing: "ease-in-out" },
  { transform: "translateY(0) scale(1, 1)" },
];

/** Inclinación propia de cada gesto: hacia el ala que saluda, un cabeceo en el guiño. */
const LEAN: Record<Gesture, Keyframe[]> = {
  saludo: [
    { transform: "rotate(0)" },
    { transform: "rotate(-1.2deg)", offset: 0.25 },
    { transform: "rotate(2.4deg)", offset: 0.6 },
    { transform: "rotate(-0.6deg)", offset: 0.85 },
    { transform: "rotate(0)" },
  ],
  guino: [
    { transform: "rotate(0)" },
    { transform: "rotate(1.6deg)", offset: 0.4 },
    { transform: "rotate(-0.5deg)", offset: 0.75 },
    { transform: "rotate(0)" },
  ],
};

/** Desenfoque de movimiento alrededor del corte: el ojo lee un gesto rápido, no un cambio de imagen. */
const SMEAR: Keyframe[] = [
  { filter: "blur(0)" },
  { filter: "blur(2px)", offset: 0.2 },
  { filter: "blur(0.6px)", offset: 0.32 },
  { filter: "blur(0)", offset: 0.45 },
  { filter: "blur(0)" },
];

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type HeroMascotProps = {
  label: string;
  className?: string;
  style?: CSSProperties;
};

/**
 * Naki con tres poses (quieto, guiño, saludo) en bucle; el clic alterna saludo
 * y guiño. Las poses comparten lienzo con las patas alineadas; la transición
 * vive en `morph` (Web Animations, fuera del ciclo de React).
 */
export const HeroMascot = ({ label, className, style }: HeroMascotProps) => {
  const layers = useRef<Partial<Record<Pose, HTMLImageElement | null>>>({});
  const body = useRef<HTMLSpanElement>(null);
  const lean = useRef<HTMLSpanElement>(null);
  const current = useRef<Pose>("base");
  const timer = useRef(0);
  const step = useRef(0);
  const lastGesture = useRef<Gesture>("saludo");
  // Cada gesto dispara su ráfaga (destello o trazos); la `key` la reinicia.
  const [burst, setBurst] = useState<{ pose: Gesture; n: number } | null>(null);

  const swap = useRef(0);

  /** Muestra una sola pose: las demás quedan a opacidad 0 en el mismo fotograma. */
  const showOnly = (pose: Pose) => {
    POSES.forEach((p) => {
      const el = layers.current[p];
      if (el) el.style.opacity = p === pose ? "1" : "0";
    });
  };

  const morph = (to: Pose) => {
    const from = current.current;
    if (to === from) return;
    current.current = to;

    // Un cambio a medias se cierra en seco antes de empezar el siguiente.
    window.clearTimeout(swap.current);
    [body.current, lean.current].forEach((el) => el?.getAnimations().forEach((a) => a.finish()));

    if (reducedMotion()) {
      showOnly(to);
      return;
    }

    const gesture: Gesture = to === "base" ? (from as Gesture) : to;
    body.current?.animate(SQUASH, { duration: MORPH_MS });
    body.current?.animate(SMEAR, { duration: MORPH_MS });
    lean.current?.animate(LEAN[gesture], { duration: MORPH_MS * 1.7, easing: "ease-in-out" });
    swap.current = window.setTimeout(() => showOnly(to), SWAP_AT);

    if (to !== "base") setBurst((b) => ({ pose: to, n: (b?.n ?? 0) + 1 }));
  };

  const runLoop = () => {
    window.clearTimeout(timer.current);
    const [next, ms] = SCRIPT[step.current % SCRIPT.length];
    morph(next);
    step.current += 1;
    timer.current = window.setTimeout(runLoop, ms);
  };

  useEffect(() => {
    // Decodificadas de antemano: si una pose tarda un fotograma en pintarse, el corte deja un hueco.
    Object.values(layers.current).forEach((el) => el?.decode?.().catch(() => {}));
    // Con movimiento reducido no hay bucle; el clic sigue cambiando la pose.
    if (reducedMotion()) return;
    timer.current = window.setTimeout(runLoop, 2400);
    return () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(swap.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onClick = () => {
    window.clearTimeout(timer.current);
    const gesture: Gesture = lastGesture.current === "saludo" ? "guino" : "saludo";
    lastGesture.current = gesture;
    morph(gesture);
    step.current = 0;
    timer.current = window.setTimeout(
      () => (reducedMotion() ? morph("base") : runLoop()),
      GESTURE_MS[gesture],
    );
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "pointer-events-auto relative block w-full cursor-pointer rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white",
        className,
      )}
      style={style}
    >
      {/* Tres capas de transformación para que no se pisen: respiración, inclinación y rebote. */}
      <span className="mascot-breath block origin-bottom">
        <span ref={lean} className="block origin-bottom">
          <span ref={body} className="relative block origin-bottom">
            {POSES.map((p) => (
              <Image
                key={p}
                ref={(el) => {
                  layers.current[p] = el;
                }}
                src={`/images/hero/pajaro-${p}.webp`}
                alt=""
                width={852}
                height={1000}
                priority={p === "base"}
                loading={p === "base" ? undefined : "eager"}
                quality={90}
                sizes="(min-width: 1024px) 34vw, 60vw"
                className={cn("h-auto w-full", p !== "base" && "absolute inset-0")}
                style={{ opacity: p === "base" ? 1 : 0 }}
              />
            ))}

            {burst?.pose === "guino" && (
              <span
                key={burst.n}
                className="mascot-twinkle absolute"
                style={{ left: "60%", top: "11%" } as CSSProperties}
              >
                <svg viewBox="0 0 24 24" className="block h-full w-full text-accent-yellow drop-shadow-[0_0_6px_currentColor]">
                  <path fill="currentColor" d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z" />
                </svg>
              </span>
            )}

            {burst?.pose === "saludo" && (
              <span key={burst.n} className="absolute" style={{ left: "88%", top: "10%", width: "16%" }}>
                {[0, 1, 2].map((i) => (
                  <svg
                    key={i}
                    viewBox="0 0 20 40"
                    className="mascot-swoosh absolute top-0 left-0 w-1/3 text-white"
                    style={{ "--i": i, left: `${i * 30}%`, top: `${i * 18}%` } as CSSProperties}
                  >
                    <path d="M4 4 Q16 20 4 36" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                ))}
              </span>
            )}
          </span>
        </span>
      </span>
    </button>
  );
};
