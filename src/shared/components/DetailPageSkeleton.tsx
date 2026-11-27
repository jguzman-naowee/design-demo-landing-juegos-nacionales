import { HEADER_OVERLAP } from "@/components/UX-UI/Banner";
import { Container } from "@/components/UX-UI/Container";
import { cn } from "@/lib/utils";
import { Skeleton } from "./Skeleton";

/**
 * Esqueleto de una ficha interior (partido, prueba, deportista, sede…): el hero con
 * la misma altura que `PageHero` y bloques de contenido debajo, para que el salto
 * entre fichas hermanas se note sin mover el layout.
 */
export const DetailPageSkeleton = () => (
  <div aria-busy className="motion-reduce:[&_*]:animate-none">
    <div
      className={cn(
        "flex min-h-[272px] items-end rounded-b-hero-sm bg-surface-dark/90 pt-14 md:min-h-[285px] md:rounded-b-hero lg:min-h-[290px] lg:pt-16 xl:min-h-[301px] xl:pt-20",
        HEADER_OVERLAP,
      )}
    >
      <Container className="flex w-full flex-col gap-4 pb-6">
        <Skeleton className="h-4 w-56 bg-white/20" />
        <Skeleton className="h-12 w-80 max-w-full bg-white/25" />
        <Skeleton className="h-5 w-96 max-w-full bg-white/15" />
      </Container>
    </div>
    <Container className="flex flex-col gap-8 pt-8 pb-20 md:pt-12">
      <Skeleton className="h-11 w-40 rounded-full" />
      <Skeleton className="h-48 w-full rounded-container" />
      <div className="grid gap-6 md:grid-cols-2">
        <Skeleton className="h-72 w-full rounded-container" />
        <Skeleton className="h-72 w-full rounded-container" />
      </div>
    </Container>
  </div>
);
