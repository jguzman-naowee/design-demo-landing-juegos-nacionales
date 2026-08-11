import { cmsSource } from "./cmsSource";
import type { ContentSource } from "./contentSource";
import { fixtureSource } from "./fixtureSource";

/**
 * Selector de fuente de contenido.
 *
 * Mientras `NEXT_PUBLIC_API_URL` esté vacía, la landing corre 100% con
 * fixtures. En cuanto apunte al CMS, se sirve contenido real — sin tocar un
 * solo componente y sin comentar código.
 *
 * Que la selección sea una variable de entorno y no un `if` comentado es
 * deliberado: es exactamente el fallo que dejó a `landing-web-suid` con la
 * llamada al API muerta dentro del service.
 */
const useCms = Boolean(process.env.NEXT_PUBLIC_API_URL);

/**
 * Capacidades que el CMS ya sirve de verdad.
 *
 * El CMS Central se construye por fases: en F1 existen `posts`, `media`,
 * `authors`, `categories` y `tags`; los documentos, banners, navegación, FAQs y
 * organismos llegan en F2. Sin esta lista, encender `NEXT_PUBLIC_API_URL`
 * mandaría toda la landing contra endpoints que todavía no existen.
 *
 * **Esta lista solo crece.** Cada capacidad que entre en el CMS se añade aquí y
 * el fixture correspondiente deja de usarse. Cuando estén todas, el selector
 * vuelve a ser `useCms ? cmsSource : fixtureSource` y este archivo se simplifica.
 */
const CMS_BACKED = [
  "listPosts",
  "getPostBySlug",
  "listCategories",
  "listAuthors",
  "listPhotos",
  "listPhotoAlbums",
] as const satisfies readonly (keyof ContentSource)[];

type CmsBacked = (typeof CMS_BACKED)[number];

const isCmsBacked = (key: keyof ContentSource): key is CmsBacked =>
  (CMS_BACKED as readonly string[]).includes(key);

/**
 * Fuente mixta: CMS para lo que ya existe, fixtures para lo que falta.
 *
 * Es andamiaje explícito y temporal, no una arquitectura. La alternativa —
 * apagar el CMS hasta que estén todas las collections — retrasaría la
 * verificación de la primera integración real hasta el final, que es cuando
 * salen caros los errores de contrato.
 */
const hybridSource: ContentSource = new Proxy(fixtureSource, {
  get(fixtures, key: string, receiver) {
    if (key === "name") return "cms";
    if (isCmsBacked(key as keyof ContentSource)) {
      return Reflect.get(cmsSource, key, cmsSource);
    }
    return Reflect.get(fixtures, key, receiver);
  },
});

export const content: ContentSource = useCms ? hybridSource : fixtureSource;

export type { ContentSource, ListPostsQuery, Paginated } from "./contentSource";
