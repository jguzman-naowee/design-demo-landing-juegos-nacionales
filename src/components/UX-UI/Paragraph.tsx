import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface ParagraphProps {
  children: ReactNode;
  size?: "sm" | "md" | "lg";
  tone?: "default" | "muted";
  className?: string;
}

const SIZES = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg md:text-xl",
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
      tone === "muted" ? "text-ink-muted" : "text-ink-soft",
      className,
    )}
  >
    {children}
  </p>
);
