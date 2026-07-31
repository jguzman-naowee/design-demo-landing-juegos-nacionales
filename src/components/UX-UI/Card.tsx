import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Media } from "@/content/types";
import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  /** Eleva la tarjeta al pasar el cursor. Para tarjetas que son enlaces. */
  interactive?: boolean;
}

export const Card = ({ children, className, interactive }: CardProps) => (
  <article
    className={cn(
      "overflow-hidden rounded-2xl border border-border bg-surface",
      interactive &&
        "transition-shadow duration-200 hover:shadow-lg hover:shadow-ink/5",
      className,
    )}
  >
    {children}
  </article>
);

interface CardMediaProps {
  media?: Media;
  className?: string;
  /** `sizes` de next/image. Obligatorio pensarlo: evita servir el original. */
  sizes?: string;
  priority?: boolean;
}

/**
 * Imagen de tarjeta con proporción fija (`--aspect-card`).
 *
 * Sin `media` renderiza un placeholder en vez de nada: una rejilla de tarjetas
 * con huecos de distinta altura se ve rota, y el CMS permite noticias sin hero.
 */
export const CardMedia = ({
  media,
  className,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  priority,
}: CardMediaProps) => (
  <div className={cn("relative aspect-card w-full bg-surface-alt", className)}>
    {media && (
      <Image
        src={media.url}
        alt={media.alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
    )}
  </div>
);

export const CardBody = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div className={cn("flex flex-col gap-3 p-5", className)}>{children}</div>
);
