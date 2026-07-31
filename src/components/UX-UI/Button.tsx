import NextLink from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "success" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-brand-primary text-white hover:bg-brand-primary-dark active:bg-brand-primary-dark",
  /** Acción principal del diseño: verde, radio de control (12px). */
  success:
    "rounded-control bg-green-500 text-white hover:bg-green-500-dark active:bg-green-500-dark",
  secondary:
    "border border-border bg-surface text-ink hover:bg-surface-alt active:bg-surface-alt",
  ghost: "text-brand-primary hover:bg-brand-primary-50",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-base",
};

const base = cn(
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold",
  "transition-colors duration-150",
  "disabled:pointer-events-none disabled:opacity-50",
);

interface CommonProps {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
}

type ButtonAsButton = CommonProps &
  Omit<ComponentProps<"button">, keyof CommonProps> & { href?: never };

type ButtonAsLink = CommonProps &
  Omit<ComponentProps<typeof NextLink>, keyof CommonProps> & { href: string };

/**
 * Botón polimórfico: renderiza `<button>` o `<Link>` según reciba `href`.
 *
 * Se resuelve aquí y no en el call site porque los CTA del CMS llegan como
 * `Link` (con href) mientras que los controles de UI son botones, y ambos deben
 * verse idénticos.
 */
export const Button = (props: ButtonAsButton | ButtonAsLink) => {
  const {
    children,
    variant = "primary",
    size = "md",
    className,
    ...rest
  } = props;
  const classes = cn(base, VARIANTS[variant], SIZES[size], className);

  if (rest.href !== undefined) {
    return (
      <NextLink
        {...(rest as ComponentProps<typeof NextLink>)}
        className={classes}
      >
        {children}
      </NextLink>
    );
  }

  return (
    <button {...(rest as ComponentProps<"button">)} className={classes}>
      {children}
    </button>
  );
};
