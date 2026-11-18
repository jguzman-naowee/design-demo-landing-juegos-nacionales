import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  getSportByName,
  pictogramOfSport,
} from "@/modules/competition/lookups";

interface SportTagProps {
  sport: string;
  /** `md` en la tabla; `lg` en el perfil. */
  size?: "md" | "lg";
  className?: string;
  /** Enlaza el nombre al calendario del deporte, si éste existe. */
  link?: boolean;
}

const SIZES = {
  md: { box: "size-9", text: "text-xs", initial: "text-sm" },
  lg: {
    box: "size-20",
    text: "font-display text-3xl leading-9 font-bold",
    initial: "text-3xl",
  },
} as const;

/**
 * Deporte con su pictograma.
 *
 * El pictograma es decorativo (`alt=""`): el nombre va al lado en texto, y
 * describirlo lo anunciaría dos veces. Si el deporte no tiene dibujo todavía, la
 * caja muestra su inicial en el mismo hueco, para que la columna no se desalinee
 * ni parezca que falta algo.
 */
export const SportTag = ({ sport, size = "md", className, link }: SportTagProps) => {
  const sportId = getSportByName(sport)?.id;
  const src = sportId ? pictogramOfSport(sportId) : undefined;
  const { box, text, initial } = SIZES[size];

  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "flex flex-none items-center justify-center overflow-hidden rounded-control bg-surface-muted",
          box,
        )}
      >
        {src ? (
          <Image
            src={src}
            alt=""
            width={72}
            height={72}
            className="size-full object-contain p-1"
          />
        ) : (
          <span
            aria-hidden
            className={cn("font-display font-bold text-neutral-600", initial)}
          >
            {sport.charAt(0)}
          </span>
        )}
      </span>
      <span className={cn("font-semibold text-neutral-900", text)}>
        {link && sportId ? (
          <Link
            href={`/calendario/${sportId}`}
            className="underline-offset-4 transition-colors hover:text-green-500 hover:underline focus-visible:text-green-500 focus-visible:underline"
          >
            {sport}
          </Link>
        ) : (
          sport
        )}
      </span>
    </span>
  );
};
