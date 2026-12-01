import {
  fixtureBanners,
  fixtureDocuments,
  fixtureEntityEditorial,
  fixtureFaqs,
  fixtureNavigation,
  fixtureOrganizations,
  fixturePhotoAlbums,
  fixturePhotos,
  fixturePosts,
} from "../fixtures";
import { withDummySportDescription } from "./dummyDescriptions";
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
 * Búsqueda sobre título y entradilla, insensible a mayúsculas y a tildes. Es una
 * aproximación al `like` del CMS: sirve para trabajar la interfaz, no pretende
 * ser el mismo algoritmo.
 */
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

const matchesSearch = (post: Post, search: string) => {
  const needle = normalize(search.trim());
  if (!needle) return true;
  return normalize(`${post.title} ${post.excerpt}`).includes(needle);
};

/**
 * Fuente en memoria. Replica el mismo contrato que tendrá el CMS —incluyendo
 * paginación y filtros— para que la UI no tenga que cambiar cuando se cambie
 * de fuente.
 */
export const fixtureSource: ContentSource = {
  name: "fixtures",

  async listPosts(query: ListPostsQuery = {}) {
    const {
      page = 1,
      limit = 10,
      categorySlug,
      tagSlug,
      search,
      authorId,
      sort = "recent",
    } = query;

    const filtered = fixturePosts
      .filter((post) => post.status === "published")
      .filter((post) => !categorySlug || post.category?.slug === categorySlug)
      .filter(
        (post) => !tagSlug || post.tags.some((tag) => tag.slug === tagSlug),
      )
      .filter((post) => !authorId || post.author?.id === authorId)
      .filter((post) => !search || matchesSearch(post, search))
      .sort(sort === "oldest" ? (a, b) => byNewest(b, a) : byNewest);

    return paginate(filtered, page, limit);
  },

  async getPostBySlug(slug) {
    return fixturePosts.find((post) => post.slug === slug) ?? null;
  },

  async listCategories() {
    // Se derivan de las notas: en fixtures no hay colección aparte.
    const byId = new Map(
      fixturePosts
        .filter((post) => post.category)
        .map((post) => [post.category!.id, post.category!]),
    );
    return [...byId.values()];
  },

  async listAuthors() {
    const byId = new Map(
      fixturePosts
        .filter((post) => post.author)
        .map((post) => [post.author!.id, post.author!]),
    );
    return [...byId.values()];
  },

  async listDocuments(query = {}) {
    const { page = 1, limit = 10, group, category, search } = query;
    const filtered = fixtureDocuments
      .filter((document) => !group || document.group?.slug === group)
      .filter((document) => !category || document.category?.slug === category)
      .filter(
        (document) =>
          !search || normalize(document.title).includes(normalize(search.trim())),
      );
    return paginate(filtered, page, limit);
  },

  async listPhotos(query = {}) {
    const { page = 1, limit = 12, albumSlug } = query;
    const filtered = fixturePhotos.filter(
      (photo) => !albumSlug || photo.album?.slug === albumSlug,
    );
    return paginate(filtered, page, limit);
  },

  async listPhotoAlbums() {
    return fixturePhotoAlbums;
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

  async getEntityEditorial(kind, slug) {
    const base = fixtureEntityEditorial[`${kind}:${slug}`] ?? null;
    return kind === "sport" ? withDummySportDescription(slug, base) : base;
  },
};
