import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type Tone = "neutral" | "brand" | "success" | "warning" | "danger";

const TONES: Record<Tone, string> = {
  neutral: "bg-surface-alt text-ink-soft",
  brand: "bg-brand-primary-50 text-brand-primary",
  success: "bg-success-50 text-success",
  warning: "bg-warning-50 text-warning",
  danger: "bg-danger-50 text-danger",
};

interface BadgeProps {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}

export const Badge = ({
  children,
  tone = "neutral",
  className,
}: BadgeProps) => (
  <span
    className={cn(
      "inline-flex items-center rounded-full px-2.5 py-1",
      "text-2xs font-semibold tracking-label uppercase",
      TONES[tone],
      className,
    )}
  >
    {children}
  </span>
);
