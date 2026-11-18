/**
 * Cargador de imágenes para la copia congelada.
 *
 * Con `unoptimized`, Next devuelve el `src` tal cual y NO le antepone el
 * `basePath`, así que en Pages todas las imágenes de `public/` darían 404. Este
 * cargador se lo pone.
 *
 * Sin importar de `@/lib`: Next carga este fichero por ruta directa y los alias
 * de TypeScript no siempre resuelven en ese contexto.
 */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function staticImageLoader({ src }: { src: string }): string {
  return src.startsWith("/") ? `${BASE}${src}` : src;
}
