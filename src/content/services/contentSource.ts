import type { Locale } from "@/i18n/locales";
import type { Banner, Faq, Navigation, Organization, Post } from "../types";

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ListPostsQuery {
  page?: number;
  limit?: number;
  categorySlug?: string;
  tagSlug?: string;
  locale?: Locale;
}

/**
 * Contrato de la fuente de contenido.
 *
 * Existen dos implementaciones: `fixtureSource` (hoy) y `cmsSource` (cuando el
 * CMS Central esté en pie). La landing entera consume esta interfaz y nunca
 * sabe cuál está activa.
 *
 * Esto es lo que evita repetir el error de `landing-web-suid`: allí la llamada
 * al API quedó comentada dentro del service y el JSON local se volvió
 * permanente, porque no había frontera que hiciera evidente cuál era la fuente
 * real. Aquí el cambio es una variable de entorno.
 */
export interface ContentSource {
  readonly name: "fixtures" | "cms";

  listPosts(query?: ListPostsQuery): Promise<Paginated<Post>>;
  getPostBySlug(slug: string, locale?: Locale): Promise<Post | null>;

  listBanners(placement: string, locale?: Locale): Promise<Banner[]>;
  getNavigation(location: string, locale?: Locale): Promise<Navigation | null>;
  listFaqs(group?: string, locale?: Locale): Promise<Faq[]>;
  listOrganizations(locale?: Locale): Promise<Organization[]>;
}

export const emptyPage = <T>(limit = 10): Paginated<T> => ({
  items: [],
  total: 0,
  page: 1,
  limit,
  totalPages: 0,
});
