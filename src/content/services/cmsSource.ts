import { LANDING_SLUG } from "@/config/site";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/locales";
import { http, type ApiResponse } from "@/services/baseRequest";
import {
  toBanner,
  toFaq,
  toNavigation,
  toOrganization,
  toPost,
} from "../adapters";
import type {
  BannerDto,
  FaqDto,
  NavigationDto,
  OrganizationDto,
  PaginatedDto,
  PostDto,
} from "../dto/cms.dto";
import type { Banner, Faq, Navigation, Organization } from "../types";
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

/** Parámetros presentes en toda consulta pública. */
const scoped = (locale: Locale, extra: Record<string, unknown> = {}) => ({
  locale,
  "where[landings][in]": LANDING_SLUG,
  ...extra,
});

const unwrapList = <T>(response: ApiResponse<PaginatedDto<T>>): PaginatedDto<T> =>
  response.data ?? {
    docs: [],
    totalDocs: 0,
    page: 1,
    limit: 0,
    totalPages: 0,
  };

export const cmsSource: ContentSource = {
  name: "cms",

  async listPosts(query: ListPostsQuery = {}) {
    const {
      page = 1,
      limit = 10,
      categorySlug,
      tagSlug,
      locale = DEFAULT_LOCALE,
    } = query;

    const response = await http.get<PaginatedDto<PostDto>>("/posts", {
      params: scoped(locale, {
        page,
        limit,
        sort: "-published_at",
        depth: 2,
        ...(categorySlug ? { "where[category.slug][equals]": categorySlug } : {}),
        ...(tagSlug ? { "where[tags.slug][in]": tagSlug } : {}),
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
    const response = await http.get<PaginatedDto<NavigationDto>>("/navigation", {
      params: scoped(locale, {
        "where[location][equals]": location,
        limit: 1,
        depth: 2,
      }),
    });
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
};
