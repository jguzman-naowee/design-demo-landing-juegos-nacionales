import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type HeadingTag = "h1" | "h2" | "h3" | "h4";

interface TitleProps {
  children: ReactNode;
  /** Nivel semántico. Se elige por jerarquía del documento, no por tamaño. */
  as?: HeadingTag;
  /** Tamaño visual. Independiente de `as` para no romper la jerarquía por diseño. */
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  id?: string;
}

const SIZES = {
  sm: "text-lg md:text-xl",
  md: "text-xl md:text-2xl",
  lg: "text-2xl md:text-4xl",
  xl: "text-4xl md:text-6xl",
} as const;

/** Tamaño por defecto de cada nivel, sobreescribible con `size`. */
const DEFAULT_SIZE: Record<HeadingTag, keyof typeof SIZES> = {
  h1: "xl",
  h2: "lg",
  h3: "md",
  h4: "sm",
};

export const Title = ({
  children,
  as: Tag = "h2",
  size,
  className,
  id,
}: TitleProps) => (
  <Tag
    id={id}
    className={cn(
      "font-display font-bold text-balance text-ink",
      SIZES[size ?? DEFAULT_SIZE[Tag]],
      className,
    )}
  >
    {children}
  </Tag>
);
