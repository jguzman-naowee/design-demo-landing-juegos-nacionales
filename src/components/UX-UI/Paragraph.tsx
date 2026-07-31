import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface ParagraphProps {
  children: ReactNode;
  size?: "sm" | "md" | "lg";
  /** `strong` es el cuerpo de una nota: contraste alto para lectura larga. */
  tone?: "default" | "muted" | "strong";
  className?: string;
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

export const Paragraph = ({
  children,
  size = "md",
  tone = "default",
  className,
}: ParagraphProps) => (
  <p
    className={cn(
      "leading-relaxed text-pretty",
      SIZES[size],
      TONES[tone],
      className,
    )}
  >
    {children}
  </p>
);
