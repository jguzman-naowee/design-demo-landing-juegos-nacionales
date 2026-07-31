import { cn } from "@/lib/utils";

/**
 * Bloque de carga. Se usa dentro de `loading.tsx` y de los `Suspense` de cada
 * sección, para que el layout no salte cuando llegue el contenido.
 */
export const Skeleton = ({ className }: { className?: string }) => (
  <div
    aria-hidden
    className={cn("animate-pulse rounded-lg bg-surface-alt", className)}
  />
);

/** Esqueleto de una rejilla de tarjetas, la forma más repetida del sitio. */
export const CardGridSkeleton = ({ count = 3 }: { count?: number }) => (
  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: count }, (_, index) => (
      <div
        key={index}
        className="overflow-hidden rounded-2xl border border-border"
      >
        <Skeleton className="aspect-card w-full rounded-none" />
        <div className="flex flex-col gap-3 p-5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
    ))}
  </div>
);
