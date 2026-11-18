import Image from "next/image";
import { cn } from "@/lib/utils";
import { pictogramOfSport } from "../lookups";

/** Pictograma decorativo del deporte; sin dibujo, no pinta nada. */
export const SportPictogram = ({
  sportId,
  className,
}: {
  sportId: string;
  className?: string;
}) => {
  const src = pictogramOfSport(sportId);
  if (!src) return null;
  return (
    <Image
      src={src}
      alt=""
      width={96}
      height={96}
      className={cn("size-12 flex-none object-contain", className)}
    />
  );
};
