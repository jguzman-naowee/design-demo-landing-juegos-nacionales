import Image from "next/image";
import { cn } from "@/lib/utils";
import type { FinalDelegation } from "../lookups";

/**
 * Bandera de una delegación, decorativa: el nombre siempre va al lado en texto.
 * Las iniciales quedan detrás, para que si el archivo no carga no haya un hueco
 * (mismo criterio que el mosaico de `/delegaciones`).
 */
export const DelegationFlag = ({
  delegation,
  className,
  sizes = "48px",
}: {
  delegation: Pick<FinalDelegation, "slug" | "initials">;
  className?: string;
  sizes?: string;
}) => (
  <span
    className={cn(
      "relative flex aspect-3/2 w-8 flex-none items-center justify-center overflow-hidden rounded-[3px] border border-border-soft bg-surface font-display text-2xs font-bold text-brand-primary",
      className,
    )}
  >
    {delegation.initials}
    <Image
      src={`/images/delegaciones/${delegation.slug}.png`}
      alt=""
      width={240}
      height={160}
      sizes={sizes}
      className="absolute inset-0 size-full bg-surface object-cover"
    />
  </span>
);
