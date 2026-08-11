/**
 * Forma en que el CMS devuelve los datos por el cable.
 *
 * Convenciones que impone el análisis:
 *  - bodies y campos en `snake_case` (§5.3)
 *  - relaciones que pueden venir como id (string) o como objeto expandido,
 *    según el `depth` de la consulta — de ahí `Relation<T>`
 *  - el rich text es un árbol JSON de Lexical, jamás un string de HTML
 *
 * Estos tipos son PROVISIONALES: se reemplazan por los generados por Payload
 * (`payload-types.ts`) vía `@naowee-tech/cms-client` cuando el CMS exista
 * (condición 6). Que vivan aislados aquí es justamente lo que hace barato ese
 * reemplazo.
 */

/** Una relación llega como id suelto o como documento expandido. */
export type Relation<T> = string | T;

export interface MediaDto {
  /** Payload sobre Postgres usa ids numéricos; el dominio los normaliza a string. */
  id: number | string;
  url: string;
  alt: string;
  caption?: string | null;
  width?: number | null;
  height?: number | null;
}

export interface DocumentDto {
  id: string;
  title: string;
  /** El archivo llega como media del CMS o como enlace externo. */
  file?: Relation<MediaDto> | null;
  external_url?: string | null;
  published_at: string;
  group?: Relation<TaxonomyDto> | null;
  category?: Relation<TaxonomyDto> | null;
  filesize?: number | null;
}

/**
 * Un documento de la collection `media` de Payload, tal como lo devuelve su
 * API nativa.
 *
 * Dos diferencias con el resto de este archivo, y son deliberadas:
 *
 *  - **camelCase, no snake_case.** La convención `snake_case` de §5.3 es del
 *    gateway de Laravel. Mientras la landing hable con la API nativa de Payload
 *    (F1), los campos llegan en camelCase. Cuando exista la capa de lectura
 *    pública con el envoltorio de la casa (F4, condición 5), este es el tipo
 *    que se ajusta — y el adapter absorbe el cambio.
 *  - **No hay collection `photos`.** Una foto de la galería es un documento de
 *    `media` con `mimeType` de imagen. El álbum es su `category`.
 */
export interface MediaDocDto extends MediaDto {
  filename?: string | null;
  mimeType?: string | null;
  filesize?: number | null;
  createdAt: string;
  updatedAt?: string | null;
  thumbnailURL?: string | null;
  sizes?: Record<string, MediaSizeDto> | null;
  category?: Relation<TaxonomyDto> | null;
  tags?: Relation<TaxonomyDto>[] | null;
  landings?: Relation<{ id: number | string; slug: string }>[] | null;
}

export interface MediaSizeDto {
  url?: string | null;
  width?: number | null;
  height?: number | null;
}

export interface AuthorDto {
  id: number | string;
  name: string;
  position?: string | null;
  bio?: string | null;
  photo?: Relation<MediaDto> | null;
}

export interface TaxonomyDto {
  id: number | string;
  name: string;
  slug: string;
}

/** Raíz del árbol de Lexical. Opaca hasta que exista el serializer. */
export interface LexicalDto {
  root: unknown;
}

export interface SeoDto {
  title?: string | null;
  description?: string | null;
  image?: Relation<MediaDto> | null;
  noIndex?: boolean | null;
}

/**
 * Una noticia tal como la devuelve la collection `posts` de Payload.
 *
 * camelCase por el mismo motivo que `MediaDocDto`: es la API nativa. Los campos
 * localizados (`title`, `excerpt`, `content`) llegan ya resueltos al `locale`
 * de la consulta, no como diccionario por idioma.
 */
export interface PostDto {
  id: number | string;
  slug: string;
  title: string;
  excerpt?: string | null;
  hero?: Relation<MediaDto> | null;
  content: LexicalDto;
  author?: Relation<AuthorDto> | null;
  category?: Relation<TaxonomyDto> | null;
  tags?: Relation<TaxonomyDto>[] | null;
  landings?: Relation<{ id: number | string; slug: string }>[] | null;
  publishedAt?: string | null;
  createdAt: string;
  featured?: boolean | null;
  _status?: "draft" | "published";
  seo?: SeoDto | null;
}

export interface LinkDto {
  label: string;
  href: string;
  external?: boolean | null;
}

export interface BannerDto {
  id: string;
  title: string;
  subtitle?: string | null;
  image: Relation<MediaDto>;
  cta?: LinkDto | null;
  placement: string;
  order?: number | null;
  starts_at?: string | null;
  ends_at?: string | null;
}

export interface NavigationItemDto extends LinkDto {
  id: string;
  children?: NavigationItemDto[] | null;
}

export interface NavigationDto {
  location: string;
  items: NavigationItemDto[];
}

export interface FaqDto {
  id: string;
  question: string;
  answer: LexicalDto;
  group?: string | null;
}

export interface OrganizationDto {
  id: string;
  name: string;
  logo?: Relation<MediaDto> | null;
  description?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
}

/** Listado paginado nativo de Payload. */
export interface PaginatedDto<T> {
  docs: T[];
  totalDocs: number;
  page: number;
  limit: number;
  totalPages: number;
}
