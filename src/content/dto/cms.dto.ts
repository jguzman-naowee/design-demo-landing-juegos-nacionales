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
  id: string;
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
  filesize?: number | null;
}

export interface PhotoDto {
  id: string;
  title: string;
  media: Relation<MediaDto>;
  published_at: string;
  album?: Relation<TaxonomyDto> | null;
}

export interface AuthorDto {
  id: string;
  name: string;
  position?: string | null;
  bio?: string | null;
  photo?: Relation<MediaDto> | null;
}

export interface TaxonomyDto {
  id: string;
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
  no_index?: boolean | null;
}

export interface PostDto {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  hero?: Relation<MediaDto> | null;
  content: LexicalDto;
  author?: Relation<AuthorDto> | null;
  category?: Relation<TaxonomyDto> | null;
  tags?: Relation<TaxonomyDto>[] | null;
  landings?: Relation<{ id: string; slug: string }>[] | null;
  published_at: string;
  location?: string | null;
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
