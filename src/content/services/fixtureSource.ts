import {
  fixtureBanners,
  fixtureFaqs,
  fixtureNavigation,
  fixtureOrganizations,
  fixturePosts,
} from "../fixtures";
import type { ContentSource, ListPostsQuery, Paginated } from "./contentSource";
import type { Post } from "../types";

const paginate = <T>(items: T[], page: number, limit: number): Paginated<T> => {
  const start = (page - 1) * limit;
  return {
    items: items.slice(start, start + limit),
    total: items.length,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(items.length / limit)),
  };
};

const byNewest = (a: Post, b: Post) =>
  new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();

/**
 * Fuente en memoria. Replica el mismo contrato que tendrá el CMS —incluyendo
 * paginación y filtros— para que la UI no tenga que cambiar cuando se cambie
 * de fuente.
 */
export const fixtureSource: ContentSource = {
  name: "fixtures",

  async listPosts(query: ListPostsQuery = {}) {
    const { page = 1, limit = 10, categorySlug, tagSlug } = query;
    const filtered = fixturePosts
      .filter((post) => post.status === "published")
      .filter((post) => !categorySlug || post.category?.slug === categorySlug)
      .filter(
        (post) => !tagSlug || post.tags.some((tag) => tag.slug === tagSlug),
      )
      .sort(byNewest);
    return paginate(filtered, page, limit);
  },

  async getPostBySlug(slug) {
    return fixturePosts.find((post) => post.slug === slug) ?? null;
  },

  async listBanners(placement) {
    return fixtureBanners
      .filter((banner) => banner.placement === placement)
      .sort((a, b) => a.order - b.order);
  },

  async getNavigation(location) {
    return fixtureNavigation.find((nav) => nav.location === location) ?? null;
  },

  async listFaqs(group) {
    return fixtureFaqs.filter((faq) => !group || faq.group === group);
  },

  async listOrganizations() {
    return fixtureOrganizations;
  },
};
