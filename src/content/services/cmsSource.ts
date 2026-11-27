import { LANDING_SLUG } from "@/config/site";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/locales";
import { http, type ApiResponse } from "@/services/baseRequest";
import {
  toAuthor,
  toBanner,
  toDocument,
  toFaq,
  toNavigation,
  toOrganization,
  toPhotoFromMedia,
  toPost,
  toTaxonomy,
} from "../adapters";
import type {
  AuthorDto,
  BannerDto,
  DocumentDto,
  FaqDto,
  MediaDocDto,
  NavigationDto,
  OrganizationDto,
  PaginatedDto,
  PostDto,
  TaxonomyDto,
} from "../dto/cms.dto";
import type {
  Author,
  Banner,
  DocumentFile,
  Faq,
  Navigation,
  Organization,
  Photo,
  Taxonomy,
} from "../types";
import {
  emptyPage,
  type ContentSource,
  type ListPostsQuery,
  type Paginated,
} from "./contentSource";

/**
 * Fuente respaldada por el CMS Central.
 *
 * TODO(F3): cuando `@naowee-tech/cms-client` esté publicado, reemplazar las
 * llamadas `http.get` por el cliente y los DTO locales por los tipos generados
 * por Payload. La firma de este objeto no cambia.
 *
 * Todo listado filtra por `LANDING_SLUG`: el CMS es un pool compartido y es el
 * consumidor quien pide lo suyo (CMS Central §6.7).
 */

/**
 * Parámetros presentes en toda consulta pública.
 *
 * El filtro va por `landings.slug` y no por `landings`: en Payload la relación
 * guarda ids, y el slug es lo estable entre ambientes.
 */
const scoped = (locale: Locale, extra: Record<string, unknown> = {}) => ({
  locale,
  "where[landings.slug][equals]": LANDING_SLUG,
  ...extra,
});

const EMPTY_DTO_PAGE = {
  docs: [],
  totalDocs: 0,
  page: 1,
  limit: 0,
  totalPages: 0,
};

/**
 * Acepta las dos formas de respuesta y no le importa cuál llegó:
 *
 *  - la nativa de Payload, que devuelve `{ docs, totalDocs, … }` en la raíz
 *  - la envuelta en `{ state, data }`, que es la que traerá la capa de lectura
 *    pública de F4 (condición 5)
 *
 * Tolerar ambas es lo que permite que F4 entre sin tocar este archivo.
 */
const unwrapList = <T>(
  response: ApiResponse<PaginatedDto<T>> | PaginatedDto<T>,
): PaginatedDto<T> => {
  if (!response || typeof response !== "object") return EMPTY_DTO_PAGE;

  const direct = response as Partial<PaginatedDto<T>>;
  if (Array.isArray(direct.docs)) return direct as PaginatedDto<T>;

  const wrapped = (response as ApiResponse<PaginatedDto<T>>).data;
  if (wrapped && Array.isArray(wrapped.docs)) return wrapped;

  return EMPTY_DTO_PAGE;
};

export const cmsSource: ContentSource = {
  name: "cms",

  async listPosts(query: ListPostsQuery = {}) {
    const {
      page = 1,
      limit = 10,
      categorySlug,
      tagSlug,
      search,
      authorId,
      sort = "recent",
      locale = DEFAULT_LOCALE,
    } = query;

    const response = await http.get<PaginatedDto<PostDto>>("/posts", {
      params: scoped(locale, {
        page,
        limit,
        sort: sort === "oldest" ? "publishedAt" : "-publishedAt",
        depth: 2,
        ...(categorySlug
          ? { "where[category.slug][equals]": categorySlug }
          : {}),
        ...(tagSlug ? { "where[tags.slug][in]": tagSlug } : {}),
        ...(authorId ? { "where[author][equals]": authorId } : {}),
        // Payload no tiene un "buscar en varios campos": se declara un `or` con
        // una condición por campo.
        ...(search
          ? {
              "where[or][0][title][like]": search,
              "where[or][1][excerpt][like]": search,
            }
          : {}),
      }),
    });

    const data = unwrapList(response);
    if (!data.docs.length) return emptyPage(limit);

    return {
      items: data.docs.map((dto) => toPost(dto, locale)),
      total: data.totalDocs,
      page: data.page,
      limit: data.limit,
      totalPages: data.totalPages,
    } satisfies Paginated<ReturnType<typeof toPost>>;
  },

  async getPostBySlug(slug, locale = DEFAULT_LOCALE) {
    const response = await http.get<PaginatedDto<PostDto>>("/posts", {
      params: scoped(locale, {
        "where[slug][equals]": slug,
        limit: 1,
        depth: 2,
      }),
    });
    const dto = unwrapList(response).docs[0];
    return dto ? toPost(dto, locale) : null;
  },

  /**
   * Categorías y autores no llevan filtro por landing: son taxonomías
   * compartidas del pool, no contenido asignado a un sitio (§6.7).
   */
  async listCategories(locale = DEFAULT_LOCALE): Promise<Taxonomy[]> {
    const response = await http.get<PaginatedDto<TaxonomyDto>>("/categories", {
      params: { locale, sort: "name", limit: 100 },
    });
    return unwrapList(response).docs.map(toTaxonomy);
  },

  async listAuthors(locale = DEFAULT_LOCALE): Promise<Author[]> {
    const response = await http.get<PaginatedDto<AuthorDto>>("/authors", {
      params: { locale, sort: "name", limit: 100, depth: 1 },
    });
    return unwrapList(response).docs.map(toAuthor);
  },

  async listDocuments(query = {}) {
    const {
      page = 1,
      limit = 10,
      group,
      category,
      search,
      locale = DEFAULT_LOCALE,
    } = query;

    const response = await http.get<PaginatedDto<DocumentDto>>("/documents", {
      params: scoped(locale, {
        page,
        limit,
        sort: "-published_at",
        depth: 2,
        ...(group ? { "where[group.slug][equals]": group } : {}),
        ...(category ? { "where[category.slug][equals]": category } : {}),
        ...(search ? { "where[title][like]": search } : {}),
      }),
    });

    const data = unwrapList(response);
    const items = data.docs
      .map((dto) => toDocument(dto, locale))
      .filter((document): document is DocumentFile => Boolean(document));

    if (!items.length) return emptyPage(limit);

    return {
      items,
      total: data.totalDocs,
      page: data.page,
      limit: data.limit,
      totalPages: data.totalPages,
    } satisfies Paginated<DocumentFile>;
  },

  /**
   * La galería es la collection `media` filtrada por landing. No hay
   * collection `photos` en el CMS: una foto es un medio con `mimeType` de
   * imagen, y su álbum es la categoría.
   *
   * Se ordena por `-createdAt` porque `media` no tiene `publishedAt`: los
   * medios no se publican, se suben.
   */
  async listPhotos(query = {}) {
    const { page = 1, limit = 12, albumSlug, locale = DEFAULT_LOCALE } = query;

    const response = await http.get<PaginatedDto<MediaDocDto>>("/media", {
      params: scoped(locale, {
        page,
        limit,
        sort: "-createdAt",
        depth: 1,
        "where[mimeType][like]": "image",
        ...(albumSlug ? { "where[category.slug][equals]": albumSlug } : {}),
      }),
    });

    const data = unwrapList(response);
    const items = data.docs
      .map((dto) => toPhotoFromMedia(dto, locale))
      .filter((photo): photo is Photo => Boolean(photo));

    if (!items.length) return emptyPage(limit);

    return {
      items,
      total: data.totalDocs,
      page: data.page,
      limit: data.limit,
      totalPages: data.totalPages,
    } satisfies Paginated<Photo>;
  },

  /**
   * Los álbumes son las categorías del CMS.
   *
   * Limitación conocida: `categories` es una taxonomía compartida con las
   * noticias, así que aquí pueden aparecer categorías sin ninguna foto. Se
   * resuelve en F2, cuando la galería tenga su propia agrupación.
   */
  async listPhotoAlbums(locale = DEFAULT_LOCALE): Promise<Taxonomy[]> {
    const response = await http.get<PaginatedDto<TaxonomyDto>>("/categories", {
      params: { locale, sort: "name", limit: 100 },
    });
    return unwrapList(response).docs.map(toTaxonomy);
  },

  async listBanners(placement, locale = DEFAULT_LOCALE): Promise<Banner[]> {
    const response = await http.get<PaginatedDto<BannerDto>>("/banners", {
      params: scoped(locale, {
        "where[placement][equals]": placement,
        sort: "order",
        depth: 1,
      }),
    });
    return unwrapList(response)
      .docs.map(toBanner)
      .filter((banner): banner is Banner => Boolean(banner));
  },

  async getNavigation(
    location,
    locale = DEFAULT_LOCALE,
  ): Promise<Navigation | null> {
    const response = await http.get<PaginatedDto<NavigationDto>>(
      "/navigation",
      {
        params: scoped(locale, {
          "where[location][equals]": location,
          limit: 1,
          depth: 2,
        }),
      },
    );
    const dto = unwrapList(response).docs[0];
    return dto ? toNavigation(dto) : null;
  },

  async listFaqs(group, locale = DEFAULT_LOCALE): Promise<Faq[]> {
    const response = await http.get<PaginatedDto<FaqDto>>("/faqs", {
      params: scoped(locale, {
        ...(group ? { "where[group][equals]": group } : {}),
        limit: 100,
      }),
    });
    return unwrapList(response).docs.map(toFaq);
  },

  async listOrganizations(locale = DEFAULT_LOCALE): Promise<Organization[]> {
    const response = await http.get<PaginatedDto<OrganizationDto>>(
      "/organizations",
      { params: scoped(locale, { limit: 100, depth: 1 }) },
    );
    return unwrapList(response).docs.map(toOrganization);
  },

  // Aún no hay colección de fichas en Payload (E6 del spec): sin contenido editorial.
  async getEntityEditorial() {
    return null;
  },
};
