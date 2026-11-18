import Image from "next/image";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { CountUp } from "./CountUp";
import { publicPath } from "@/lib/publicPath";
import type { MedalType } from "@/modules/competition/types";

/**
 * Medallas del SDK de Naowee (`nwt-award`, de `sdk-stencil-components`).
 *
 * El componente es un web component de Stencil que todavía no está publicado en
 * npm, así que se usa su salida: los SVG que genera `awardToSVG` del core del
 * SDK, guardados en `public/images/medallas/`. Son de dos clases:
 *
 * - `icono-*`: medalla sin cinta ni sombra y quieta, para contadores y tablas.
 * - `podio-*`: medalla grande con cinta, sombra y animación, con el puesto grabado
 *   al centro (1, 2, 3).
 *
 * Si cambia el dibujo del SDK, se vuelven a generar los seis archivos con la misma
 * llamada; no se editan a mano.
 *
 * Decorativas (`alt=""`): el nombre de la medalla va siempre en texto. Sin
 * optimizador (`unoptimized`) y con `publicPath`: son SVG, y así llevan el prefijo
 * de publicación en la copia estática.
 */
const NAME: Record<MedalType, string> = {
  gold: "oro",
  silver: "plata",
  bronze: "bronce",
};

export const MedalIcon = ({
  type,
  size = 24,
  className,
}: {
  type: MedalType;
  size?: number;
  className?: string;
}) => (
  <Image
    src={publicPath(`/images/medallas/icono-${NAME[type]}.svg`)}
    alt=""
    width={size}
    height={Math.round((size * 61) / 64)}
    unoptimized
    className={cn("flex-none", className)}
  />
);

export const PodiumMedal = ({
  type,
  width,
  className,
  style,
}: {
  type: MedalType;
  width: number;
  className?: string;
  style?: CSSProperties;
}) => (
  <Image
    src={publicPath(`/images/medallas/podio-${NAME[type]}.svg`)}
    alt=""
    width={width}
    height={Math.round((width * 313) / 280)}
    unoptimized
    className={cn("h-auto", className)}
    style={style}
  />
);

/**
 * Oro · plata · bronce, cada uno con su medalla, en una píldora. El nombre de
 * cada metal va como texto para lectores de pantalla.
 */
export const MedalCounts = ({
  gold,
  silver,
  bronze,
  labels,
  size = "md",
  countDelay,
  className,
}: {
  gold: number;
  silver: number;
  bronze: number;
  labels: Record<MedalType, string>;
  size?: "sm" | "md" | "lg";
  /** Si se da, las cifras cuentan hasta su valor tras esa espera (ms). */
  countDelay?: number;
  className?: string;
}) => {
  const icon = size === "lg" ? 28 : size === "md" ? 20 : 16;
  const text =
    size === "lg"
      ? "text-2xl leading-8"
      : size === "md"
        ? "text-base leading-6"
        : "text-xs leading-4";

  return (
    <div
      className={cn(
        "inline-flex items-center divide-x divide-border-soft rounded-full border border-border-soft bg-surface font-display font-bold text-neutral-900 tabular-nums",
        size === "sm" ? "px-0.5 py-0.5" : "px-1.5 py-1",
        text,
        className,
      )}
    >
      {(
        [
          ["gold", gold],
          ["silver", silver],
          ["bronze", bronze],
        ] as const
      ).map(([type, count]) => (
        <span
          key={type}
          className={cn(
            "flex items-center",
            // En móvil la de plata y la de bronce comparten fila: más juntas para no desbordar.
            size === "sm" ? "gap-1 px-1 sm:gap-2 sm:px-1.5" : "gap-2 px-3",
          )}
        >
          <MedalIcon type={type} size={icon} />
          <span className="sr-only">{labels[type]}</span>
          {countDelay === undefined ? (
            count
          ) : (
            <CountUp value={count} delay={countDelay} />
          )}
        </span>
      ))}
    </div>
  );
};
