import { Container } from "@/components/UX-UI/Container";
import { CardGridSkeleton, Skeleton } from "@/shared/components/Skeleton";

/**
 * Esqueleto del listado de noticias.
 *
 * Se declara por ruta y no en la raíz de `app/`: un `loading.tsx` en la raíz
 * aplicaría esta misma rejilla de tarjetas a todas las páginas del sitio, que
 * casi nunca es la forma correcta. Cada ruta declara el suyo.
 */
export default function Loading() {
  return (
    <Container className="py-14 md:py-20">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="mt-3 h-10 w-64" />
      <div className="mt-10">
        <CardGridSkeleton count={6} />
      </div>
    </Container>
  );
}
