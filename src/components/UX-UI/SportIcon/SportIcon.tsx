import type { SVGProps } from "react";
import { resolveSportIconName } from "./sportIconName";
import { SPORT_ICON_SET } from "./sportIconSet";

// Ver sportIcons.iadoc.

export type SportIconProps = SVGProps<SVGSVGElement> & { name: string };

/**
 * Icono del deporte a partir del nombre que manda el API.
 *
 * El raíz trae la base del set —trazo 1.5, extremos y uniones redondeados— y va
 * antes del spread, así que quien llama puede cambiarla. El tamaño no se
 * declara aquí a propósito: lo pone el CSS (`className="h-5 w-5"`), y el color
 * sale de `currentColor`.
 */
export function SportIcon({ name, ...props }: SportIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {SPORT_ICON_SET[resolveSportIconName(name)]}
    </svg>
  );
}
