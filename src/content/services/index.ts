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

export const content: ContentSource = useCms ? cmsSource : fixtureSource;

export type {
  ContentSource,
  ListPostsQuery,
  Paginated,
} from "./contentSource";
