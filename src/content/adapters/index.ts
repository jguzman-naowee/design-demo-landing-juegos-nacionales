/**
 * Adapters DTO → modelo de dominio.
 *
 * Única frontera donde se conoce la forma del CMS. Reglas:
 *  - toda relación puede venir sin expandir (string) → se descarta con gracia
 *  - todo `null` del backend se normaliza a `undefined` o a valor vacío
 *  - ningún componente debe importar nada de `content/dto`
 */

import { DEFAULT_LOCALE, type Locale } from "@/i18n/locales";
import type {
  AuthorDto,
  BannerDto,
  FaqDto,
  LexicalDto,
  LinkDto,
  MediaDocDto,
  MediaDto,
  NavigationDto,
  NavigationItemDto,
  DocumentDto,
  OrganizationDto,
  PostDto,
  Relation,
  SeoDto,
  TaxonomyDto,
} from "../dto/cms.dto";
import type {
  Author,
  Banner,
  DocumentFile,
  Faq,
  Link,
  Media,
  Navigation,
  NavigationItem,
  Organization,
  Photo,
  Post,
  RichText,
  Seo,
  Taxonomy,
} from "../types";

/** Devuelve el documento solo si vino expandido; si es un id suelto, nada. */
const expanded = <T>(
  relation: Relation<T> | null | undefined,
): T | undefined =>
  relation && typeof relation === "object" ? (relation as T) : undefined;

const nullish = <T>(value: T | null | undefined): T | undefined =>
  value ?? undefined;

export const toMedia = (dto: MediaDto): Media => ({
  id: String(dto.id),
  url: dto.url,
  alt: dto.alt,
  caption: nullish(dto.caption),
  width: nullish(dto.width),
  height: nullish(dto.height),
});

/**
 * Foto de galería a partir de un documento de `media`.
 *
 * En el CMS no existe una collection `photos`: la galería es el pool de medios
 * filtrado por landing, y el álbum es la categoría del medio. El título sale de
 * la caption si la hay, y si no del `alt` — que el CMS exige siempre, así que
 * nunca queda vacío.
 */
export const toPhotoFromMedia = (
  dto: MediaDocDto,
  locale: Locale = DEFAULT_LOCALE,
): Photo | undefined => {
  if (!dto.url) return undefined;

  return {
    id: String(dto.id),
    title: nullish(dto.caption) ?? dto.alt,
    media: toMedia(dto),
    publishedAt: dto.createdAt,
    album: mapExpanded(dto.category, toTaxonomy),
    locale,
  };
};

/**
 * Un documento necesita una URL: el archivo del CMS o un enlace externo. Sin
 * ninguna de las dos no hay nada que abrir, así que se descarta.
 */
export const toDocument = (
  dto: DocumentDto,
  locale: Locale = DEFAULT_LOCALE,
): DocumentFile | undefined => {
  const url = mapExpanded(dto.file, toMedia)?.url ?? nullish(dto.external_url);
  if (!url) return undefined;

  return {
    id: dto.id,
    title: dto.title,
    url,
    publishedAt: dto.published_at,
    group: mapExpanded(dto.group, toTaxonomy),
    category: mapExpanded(dto.category, toTaxonomy),
    sizeInBytes: nullish(dto.filesize),
    locale,
  };
};

export const toAuthor = (dto: AuthorDto): Author => ({
  id: String(dto.id),
  name: dto.name,
  role: nullish(dto.position),
  bio: nullish(dto.bio),
  photo: mapExpanded(dto.photo, toMedia),
});

export const toTaxonomy = (dto: TaxonomyDto): Taxonomy => ({
  id: String(dto.id),
  name: dto.name,
  slug: dto.slug,
});

export const toLink = (dto: LinkDto): Link => ({
  label: dto.label,
  href: dto.href,
  external: nullish(dto.external),
});

/**
 * El árbol de Lexical se pasa tal cual. El día que exista `<RichText>` con el
 * serializer, este adapter no cambia: ya está entregando `format: "lexical"`.
 */
export const toRichText = (dto: LexicalDto): RichText => ({
  format: "lexical",
  root: dto.root,
});

export const toSeo = (dto: SeoDto): Seo => ({
  title: nullish(dto.title),
  description: nullish(dto.description),
  image: mapExpanded(dto.image, toMedia),
  noIndex: nullish(dto.noIndex),
});

export const toPost = (
  dto: PostDto,
  locale: Locale = DEFAULT_LOCALE,
): Post => ({
  id: String(dto.id),
  slug: dto.slug,
  title: dto.title,
  excerpt: nullish(dto.excerpt) ?? "",
  hero: mapExpanded(dto.hero, toMedia),
  content: toRichText(dto.content),
  author: mapExpanded(dto.author, toAuthor),
  category: mapExpanded(dto.category, toTaxonomy),
  tags: mapExpandedList(dto.tags, toTaxonomy),
  // Una nota publicada siempre tiene `publishedAt` (lo pone un hook del CMS).
  // El `createdAt` es la red de seguridad para borradores en preview.
  publishedAt: nullish(dto.publishedAt) ?? dto.createdAt,
  status: dto._status ?? "published",
  locale,
  seo: dto.seo ? toSeo(dto.seo) : undefined,
});

export const toBanner = (dto: BannerDto): Banner | undefined => {
  const image = mapExpanded(dto.image, toMedia);
  // Un banner sin imagen expandida no es renderizable: se descarta en vez de
  // dejar que reviente aguas abajo.
  if (!image) return undefined;
  return {
    id: dto.id,
    title: dto.title,
    subtitle: nullish(dto.subtitle),
    image,
    cta: dto.cta ? toLink(dto.cta) : undefined,
    placement: dto.placement,
    order: dto.order ?? 0,
    startsAt: nullish(dto.starts_at),
    endsAt: nullish(dto.ends_at),
  };
};

export const toNavigationItem = (dto: NavigationItemDto): NavigationItem => ({
  id: dto.id,
  ...toLink(dto),
  children: dto.children?.map(toNavigationItem),
});

export const toNavigation = (dto: NavigationDto): Navigation => ({
  location: dto.location,
  items: dto.items.map(toNavigationItem),
});

export const toFaq = (dto: FaqDto): Faq => ({
  id: dto.id,
  question: dto.question,
  answer: toRichText(dto.answer),
  group: nullish(dto.group),
});

export const toOrganization = (dto: OrganizationDto): Organization => ({
  id: dto.id,
  name: dto.name,
  logo: mapExpanded(dto.logo, toMedia),
  description: nullish(dto.description),
  address: nullish(dto.address),
  phone: nullish(dto.phone),
  email: nullish(dto.email),
  website: nullish(dto.website),
});

function mapExpanded<TDto, TModel>(
  relation: Relation<TDto> | null | undefined,
  map: (dto: TDto) => TModel,
): TModel | undefined {
  const dto = expanded(relation);
  return dto ? map(dto) : undefined;
}

function mapExpandedList<TDto, TModel>(
  relations: Relation<TDto>[] | null | undefined,
  map: (dto: TDto) => TModel,
): TModel[] {
  if (!relations) return [];
  return relations
    .map((relation) => expanded(relation))
    .filter((dto): dto is TDto => Boolean(dto))
    .map(map);
}
