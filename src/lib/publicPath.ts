/**
 * Prefijo bajo el que se publica el sitio. Vacío en la landing normal, que vive
 * en la raíz de su dominio; en Pages es el nombre del repositorio.
 *
 * Lo inyecta `next.config.ts`. Tiene que ser `NEXT_PUBLIC_` para que también
 * llegue al navegador: los enlaces a documentos se pintan en el cliente.
 */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * Ruta de un archivo de `public/`, con el prefijo de publicación.
 *
 * `basePath` de Next solo alcanza a `next/link` y a las rutas que él genera. Un
 * `<a href="/instructivos/x.pdf">` o un `next/image` sin optimizador salen tal
 * cual, y en Pages —que publica bajo `/<repo>/`— eso es un 404.
 *
 * Solo toca rutas absolutas propias: una URL completa (los PDF en CloudFront, por
 * ejemplo) se devuelve intacta.
 */
export const publicPath = (path: string): string =>
  path.startsWith("/") ? `${BASE}${path}` : path;
