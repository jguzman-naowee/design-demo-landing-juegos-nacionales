import { cn } from "@/lib/utils";
import type { CSSProperties, ReactNode } from "react";

interface ParagraphProps {
  children: ReactNode;
  size?: "sm" | "md" | "lg";
  /** `strong` es el cuerpo de una nota: contraste alto para lectura larga. */
  tone?: "default" | "muted" | "strong";
  /**
   * `semibold` para los párrafos que abren o introducen —lugar y fecha,
   * entradilla—, no para destacar frases dentro del cuerpo.
   */
  weight?: "normal" | "semibold";
  className?: string;
  /**
   * Solo para valores que se calculan en tiempo de ejecución, como la sangría
   * de un párrafo de Lexical. Todo lo demás va por `className`.
   */
  style?: CSSProperties;
}

const SIZES = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg md:text-xl",
} as const;

const TONES = {
  default: "text-ink-soft",
  muted: "text-ink-muted",
  strong: "text-neutral-900",
} as const;

const WEIGHTS = {
  normal: "",
  semibold: "font-semibold",
} as const;

export const Paragraph = ({
  children,
  size = "md",
  tone = "default",
  weight = "normal",
  className,
  style,
}: ParagraphProps) => (
  <p
    style={style}
    className={cn(
      "leading-relaxed text-pretty",
      SIZES[size],
      TONES[tone],
      WEIGHTS[weight],
      className,
    )}
  >
    {children}
  </p>
);
