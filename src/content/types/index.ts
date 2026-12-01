/**
 * Modelo de dominio de la landing.
 *
 * Estos tipos son lo que consumen los componentes. NO son la forma en que el
 * CMS devuelve los datos — para eso están los DTO (`content/dto`) y los
 * adapters que traducen de uno al otro. Esa frontera es lo que permite que el
 * día que exista el CMS solo cambie el fetcher, no un solo componente.
 *
 * Derivados del modelo de contenido de "CMS Central §6.3".
 */

import type { Locale } from "@/i18n/locales";

/** Estado editorial. La landing pública solo debería ver `published`. */
export type PublicationStatus = "draft" | "published";

export interface Media {
  id: string;
  url: string;
  /** Requerido por el CMS. Nunca se renderiza una imagen sin alt. */
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
}

/**
 * Foto de la galería.
 *
 * Es más que un `Media`: la galería muestra un título y una fecha por foto, y las
 * agrupa en álbumes. El `Media` sigue siendo el archivo; esto es la pieza
 * editorial que lo envuelve.
 */
export interface Photo {
  id: string;
  title: string;
  media: Media;
  publishedAt: string;
  /** Álbum al que pertenece. Sin álbum, cae en la pestaña general. */
  album?: Taxonomy;
  locale: Locale;
}

/**
 * Documento descargable: boletines técnicos, formularios, reglamentos.
 *
 * Un tipo para todos y no uno por sección: lo que cambia entre un boletín y un
 * formulario es la agrupación, no la forma del dato.
 */
export interface DocumentFile {
  id: string;
  title: string;
  /** URL del archivo. Puede ser un PDF del CMS o un enlace externo. */
  url: string;
  publishedAt: string;
  /** Agrupación: `boletines`, `formularios`, `reglamentos`… */
  group?: Taxonomy;
  /**
   * Clasificación dentro de la agrupación. En reglamentos son las pestañas
   * (individuales, de conjunto, para-deportes…); en boletines no se usa.
   */
  category?: Taxonomy;
  /** Tamaño en bytes, si el CMS lo expone. Se muestra junto al enlace. */
  sizeInBytes?: number;
  /** Slug del deporte en los instructivos (uno por deporte); da pictograma y enlaces. */
  sportSlug?: string;
  /** Nombre visible del deporte, con tildes. */
  sportName?: string;
  locale: Locale;
}

export interface Author {
  id: string;
  name: string;
  role?: string;
  bio?: string;
  photo?: Media;
}

export interface Taxonomy {
  id: string;
  name: string;
  slug: string;
}

/**
 * Contenido de texto enriquecido.
 *
 * En el CMS esto es un árbol JSON de Lexical, nunca HTML (problemas P1 y P2 del
 * análisis). La landing todavía no trae el renderer, así que por ahora el tipo
 * es opaco y las fixtures usan la variante `plain`. Cuando entre el renderer,
 * se añade la variante `lexical` y `<RichText>` hace el switch — los llamantes
 * no cambian.
 */
/**
 * Párrafo de la variante `plain`.
 *
 * Una cadena es un párrafo de cuerpo. La forma con `emphasis` es para los
 * párrafos que no son cuerpo pero tampoco titular: la línea de lugar y fecha con
 * la que abren las notas, o una entradilla que introduce lo que sigue.
 *
 * `emphasis` describe el papel del párrafo, no su aspecto: el peso y el color los
 * decide `RichText`. En cuanto el contenido venga del CMS esto lo cubre el
 * formato de los nodos de Lexical, que ya distingue negrita.
 */
export type PlainParagraph = string | { text: string; emphasis: "lead" };

export type RichText =
  | { format: "plain"; paragraphs: PlainParagraph[] }
  | { format: "lexical"; root: unknown };

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  hero?: Media;
  content: RichText;
  author?: Author;
  category?: Taxonomy;
  tags: Taxonomy[];
  publishedAt: string;
  /** Ciudad de origen de la nota. Se muestra junto a la fecha: "Bogotá, 16 de
   *  mayo de 2025". Opcional: no toda nota tiene procedencia. */
  location?: string;
  status: PublicationStatus;
  locale: Locale;
  seo?: Seo;
}

export interface Seo {
  title?: string;
  description?: string;
  image?: Media;
  noIndex?: boolean;
}

export interface Banner {
  id: string;
  title: string;
  subtitle?: string;
  image: Media;
  cta?: Link;
  /** Dónde se muestra: `home-hero`, `news-sidebar`, etc. */
  placement: string;
  order: number;
  startsAt?: string;
  endsAt?: string;
}

export interface Link {
  label: string;
  href: string;
  external?: boolean;
}

export interface NavigationItem extends Link {
  id: string;
  children?: NavigationItem[];
}

export interface Navigation {
  /** `header`, `footer`, `topbar`. */
  location: string;
  items: NavigationItem[];
}

export interface Faq {
  id: string;
  question: string;
  answer: RichText;
  group?: string;
}

export interface Organization {
  id: string;
  name: string;
  logo?: Media;
  description?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
}

/** Entidades con ficha propia. El slug es el de la URL (`/deportes/[slug]`…). */
export type EntityKind = "sport" | "delegation" | "venue";

/**
 * Lo editorial de una ficha (E6): lo único que escribe una persona en el CMS.
 * Lo operativo (pruebas, medallas, horarios) llega por la API de la suite.
 * Campo vacío = la ficha lo omite; nunca se inventa.
 */
export interface EntityEditorial {
  /** Texto corto, 2-3 líneas. Estructurado, nunca HTML. */
  description?: RichText;
  /** Solo deportes: texto completo que abre el «Ver más» de la ficha, en un modal. */
  longDescription?: RichText;
  /** `alt` obligatorio, como en todo `Media`. */
  photo?: Media;
  /** Solo deportes: cómo se compite (fases, series, eliminatorias). */
  competitionSystem?: RichText;
  /** Solo deportes: resumen breve de las reglas, no técnico. */
  rulesSummary?: RichText;
}

/*
 * Nota: el catálogo de bloques de página (`Page`, `Block` y sus variantes) vivía
 * aquí. Se retiró junto con `content/blocks`: el CMS Central arranca sirviendo
 * solo noticias y medios, y las páginas de esta landing se componen a mano. Si
 * más adelante entra la composición por bloques, se rehace contra la config real
 * de Payload en vez de contra un catálogo especulativo.
 */
