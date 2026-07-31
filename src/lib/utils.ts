import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Une clases de Tailwind resolviendo conflictos (la última gana).
 * Es la base de la prop `className` de todos los componentes de UX-UI.
 */
export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));
