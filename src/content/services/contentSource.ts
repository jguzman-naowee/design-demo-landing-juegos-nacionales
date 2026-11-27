import type { Locale } from "@/i18n/locales";
import type {
  Author,
  DocumentFile,
  Banner,
  EntityEditorial,
  EntityKind,
  Faq,
  Navigation,
  Organization,
  Photo,
  Post,
  Taxonomy,
} from "../types";

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** Orden del listado. El listado público solo ofrece estos dos. */
export type PostSort = "recent" | "oldest";

export interface ListPostsQuery {
  page?: number;
  limit?: number;
  categorySlug?: string;
  tagSlug?: string;
  /**
   * Búsqueda por texto. La resuelve la fuente, no la UI: con el CMS es un
   * `where` sobre título y entradilla, no un filtro sobre la página actual.
   */
  search?: string;
  /** Id del autor, tal como lo expone la fuente en `Post.author.id`. */
  authorId?: string;
  sort?: PostSort;
  locale?: Locale;
}

export interface ListDocumentsQuery {
  page?: number;
  limit?: number;
  /** Agrupación: `boletines`, `formularios`, `reglamentos`… Sin valor, todos. */
  group?: string;
  /** Clasificación dentro de la agrupación. Sin valor, todas. */
  category?: string;
  /** Búsqueda por título. La resuelve la fuente, no la UI. */
  search?: string;
  locale?: Locale;
}

export interface ListPhotosQuery {
  page?: number;
  limit?: number;
  /** Álbum. Sin valor, todas las fotos. */
  albumSlug?: string;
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

  /**
   * Opciones de los filtros del listado. Van por su propio método y no
   * derivadas de la página actual: filtrar por una categoría que solo aparece en
   * la página 3 tiene que ser posible desde la página 1.
   */
  listCategories(locale?: Locale): Promise<Taxonomy[]>;
  listAuthors(locale?: Locale): Promise<Author[]>;

  listDocuments(query?: ListDocumentsQuery): Promise<Paginated<DocumentFile>>;

  listPhotos(query?: ListPhotosQuery): Promise<Paginated<Photo>>;
  /** Álbumes de la galería. Son las pestañas del listado. */
  listPhotoAlbums(locale?: Locale): Promise<Taxonomy[]>;

  listBanners(placement: string, locale?: Locale): Promise<Banner[]>;
  getNavigation(location: string, locale?: Locale): Promise<Navigation | null>;
  listFaqs(group?: string, locale?: Locale): Promise<Faq[]>;
  listOrganizations(locale?: Locale): Promise<Organization[]>;

  /** Lo editorial de la ficha de un deporte, delegación o sede. `null` si aún no se ha escrito. */
  getEntityEditorial(kind: EntityKind, slug: string, locale?: Locale): Promise<EntityEditorial | null>;
}

export const emptyPage = <T>(limit = 10): Paginated<T> => ({
  items: [],
  total: 0,
  page: 1,
  limit,
  totalPages: 0,
});
