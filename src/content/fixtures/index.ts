import { DEFAULT_LOCALE } from "@/i18n/locales";
import type {
  Banner,
  DocumentFile,
  Faq,
  Navigation,
  Organization,
  Photo,
  Post,
  RichText,
  Taxonomy,
} from "../types";

/**
 * Contenido de demostración.
 *
 * Se escribe con la forma del MODELO DE DOMINIO, no con la del CMS: son datos
 * ya adaptados. Sirven para trabajar la UI sin backend, y son desechables — el
 * día que el CMS tenga contenido real, este archivo se borra entero.
 *
 * Regla: nada fuera de `content/` debe importar de aquí.
 */

const plain = (...paragraphs: string[]): RichText => ({
  format: "plain",
  paragraphs,
});

/** Las dos notas reales reparten sus imágenes entre las de relleno. */
const FILLER_HEROES = [
  {
    id: "media-noticia-1",
    url: "/Media/Noticias/noticia-1.png",
    alt: "Comité organizador de los Juegos reunido tras la visita técnica",
    width: 1416,
    height: 898,
  },
  {
    id: "media-noticia-2",
    url: "/Media/Noticias/noticia-2.png",
    alt: "Pieza gráfica con el texto Comunicado oficial del Ministerio del Deporte",
    width: 1416,
    height: 898,
  },
] as const;

const FILLER_CATEGORIES = [
  { id: "cat-1", name: "Noticias", slug: "noticias" },
  { id: "cat-2", name: "Comunicados", slug: "comunicados" },
  { id: "cat-3", name: "Deportistas", slug: "deportistas" },
] as const;

const FILLER_AUTHORS = [
  { id: "author-1", name: "Comité Organizador", role: "Prensa" },
  { id: "author-2", name: "Ministerio del Deporte", role: "Comunicaciones" },
] as const;

const FILLER_TITLES = [
  "Sincelejo y Montería avanzan en la adecuación de sus escenarios deportivos",
  "Abierta la convocatoria de clasificación funcional para nuevos deportistas",
  "Córdoba y Sucre definen el mapa de sedes para las competencias de 2027",
  "El voleibol sentado suma dos nuevas delegaciones departamentales",
  "Comité técnico revisa el reglamento de atletismo para la próxima edición",
  "Los Juegos abren su programa de voluntariado para las ciudades sede",
  "Natación paralímpica cierra su primera concentración del año",
  "Se publica el calendario preliminar de competencias por disciplina",
  "Delegaciones inician el proceso de acreditación en línea",
  "Balance de la visita técnica a los escenarios de Montería",
];

/**
 * Notas de relleno.
 *
 * Existen para poder trabajar la paginación y los filtros —con dos notas no hay
 * segunda página ni variedad de autor o categoría— y se van con el resto del
 * archivo el día que el CMS tenga contenido real.
 *
 * Las fechas se derivan del índice y no de `Date.now()`: así el contenido de
 * demostración es el mismo en cada build y las páginas prerenderizadas no cambian
 * sin motivo.
 */
const filler: Post[] = FILLER_TITLES.map((title, index) => {
  const month = String(((index + 2) % 12) + 1).padStart(2, "0");

  return {
    id: `post-filler-${index + 1}`,
    slug: `nota-de-prueba-${index + 1}`,
    title,
    excerpt:
      "Contenido de demostración mientras el CMS Central no está en pie. Sirve para validar el listado, sus filtros y la paginación con un volumen realista de notas.",
    hero: { ...FILLER_HEROES[index % FILLER_HEROES.length] },
    content: plain(
      "Contenido de demostración. El cuerpo real de la nota llegará del CMS Central como árbol de Lexical y lo pintará `RichText`.",
      "Este párrafo solo existe para que el detalle tenga altura suficiente con la que evaluar la maquetación.",
    ),
    tags: [{ id: "tag-1", name: "Preparación", slug: "preparacion" }],
    category: {
      ...FILLER_CATEGORIES[index % FILLER_CATEGORIES.length],
    },
    author: { ...FILLER_AUTHORS[index % FILLER_AUTHORS.length] },
    publishedAt: `2026-${month}-1${index % 9}T12:00:00.000Z`,
    location: index % 2 === 0 ? "Montería" : "Sincelejo",
    status: "published",
    locale: DEFAULT_LOCALE,
  };
});

export const fixturePosts: Post[] = [
  {
    id: "post-1",
    slug: "47-escenarios-para-los-juegos-deportivos",
    title:
      "En total, 47 escenarios se proyectan para albergar los Juegos Deportivos Nacionales y Paranacionales 2027",
    excerpt:
      "Sincelejo, mayo 16 de 2025. El compromiso de Colombia con sus atletas para ofrecerles los mejores eventos, es el suficiente impulso con el que avanzan la planeación y organización de los XXIII Juegos Deportivos Nacionales y VII Paranacionales.",
    hero: {
      id: "media-noticia-1",
      url: "/Media/Noticias/noticia-1.png",
      alt: "Comité organizador de los Juegos reunido tras la visita técnica",
      width: 1416,
      height: 898,
    },
    content: plain(
      "El compromiso de Colombia con sus atletas para ofrecerles los mejores eventos es el impulso con el que avanzan la planeación y organización de los XXIII Juegos Deportivos Nacionales y VII Paranacionales.",
      "La verificación técnica de escenarios continúa en las ciudades sede.",
    ),
    tags: [{ id: "tag-3", name: "Sedes", slug: "sedes" }],
    category: { id: "cat-1", name: "Noticias", slug: "noticias" },
    author: { id: "author-1", name: "Comité Organizador", role: "Prensa" },
    publishedAt: "2025-05-16T14:00:00.000Z",
    location: "Bogotá",
    status: "published",
    locale: DEFAULT_LOCALE,
  },
  {
    id: "post-2",
    slug: "comunicado-reglamentacion-juegos-deportivos-nacionales",
    title:
      "Comunicado sobre la reglamentación de los XXIII Juegos Deportivos Nacionales y VII Paranacionales 2027",
    excerpt:
      "El Ministerio del Deporte se permite informar a la opinión pública que: En virtud a lo previsto en el artículo 27 del decreto 1228 de 1995, los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales 2027 se encuentran en proceso de reglamentación.",
    hero: {
      id: "media-noticia-2",
      url: "/Media/Noticias/noticia-2.png",
      alt: "Pieza gráfica con el texto Comunicado oficial del Ministerio del Deporte",
      width: 1416,
      height: 898,
    },
    content: plain(
      "En virtud a lo previsto en el artículo 27 del decreto 1228 de 1995, los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales 2027 se encuentran en proceso de reglamentación.",
    ),
    tags: [{ id: "tag-4", name: "Comunicados", slug: "comunicados" }],
    category: { id: "cat-2", name: "Comunicados", slug: "comunicados" },
    author: {
      id: "author-2",
      name: "Ministerio del Deporte",
      role: "Comunicaciones",
    },
    publishedAt: "2026-04-16T09:30:00.000Z",
    location: "Bogotá",
    status: "published",
    locale: DEFAULT_LOCALE,
  },
  ...filler,
];

const DOCUMENT_GROUPS = {
  boletines: { id: "group-1", name: "Boletines técnicos", slug: "boletines" },
  formularios: { id: "group-2", name: "Formularios", slug: "formularios" },
} as const;

/**
 * Boletines de demostración.
 *
 * `url` apunta a un archivo que no existe todavía: hasta que el CMS sirva los
 * PDF, pulsar "Ver" da 404. Es preferible a inventar un enlace que parezca válido.
 */
export const fixtureDocuments: DocumentFile[] = [
  ["001", "2025-06-11"],
  ["002", "2025-07-18"],
  ["003", "2025-08-25"],
  ["004", "2025-09-15"],
  ["005", "2025-10-30"],
  ["006", "2025-11-20"],
  ["007", "2025-12-10"],
  ["008", "2026-01-22"],
].map(([number, date], index) => ({
  id: `document-${index + 1}`,
  title: `Boletín Técnico N.º ${number}`,
  url: `/documentos/boletin-tecnico-${number}.pdf`,
  publishedAt: `${date}T12:00:00.000Z`,
  group: { ...DOCUMENT_GROUPS.boletines },
  locale: DEFAULT_LOCALE,
}));

const PHOTO_ALBUMS = [
  { id: "album-1", name: "General", slug: "general" },
  { id: "album-2", name: "Ceremonias", slug: "ceremonias" },
] as const;

/**
 * Fotos de la galería.
 *
 * Las proporciones se declaran variadas —verticales, cuadradas y horizontales—
 * porque la rejilla en mampostería es justo lo que hay que poder evaluar. Los
 * archivos de `public/` son todos horizontales, así que en las verticales la
 * imagen se recorta: es un mock, y el recorte lo asume `object-cover`.
 */
const PHOTO_SHAPES = [
  { width: 900, height: 1200 }, // vertical
  { width: 1200, height: 900 }, // horizontal
  { width: 1000, height: 1000 }, // cuadrada
  { width: 900, height: 1400 }, // vertical alargada
] as const;

const PHOTO_TITLES = [
  "Final nacional de boxeo juvenil",
  "Atletismo",
  "Baloncesto 3x3",
  "Baloncesto",
  "Boxeo",
  "Wilbelly Panesso",
  "Anggello Bueno",
  "Voleibol",
  "Antonio Mantiego Sierra",
  "Medallistas",
  "Juan Manuel Agudelo",
  "BMX",
];

export const fixturePhotos: Photo[] = PHOTO_TITLES.map((title, index) => {
  const shape = PHOTO_SHAPES[index % PHOTO_SHAPES.length];
  const source = FILLER_HEROES[index % FILLER_HEROES.length];

  return {
    id: `photo-${index + 1}`,
    title,
    media: {
      id: `${source.id}-photo-${index + 1}`,
      url: source.url,
      alt: `${title} — Juegos Deportivos Nacionales y Paranacionales 2027`,
      width: shape.width,
      height: shape.height,
    },
    publishedAt: "2025-10-20T12:00:00.000Z",
    album: { ...PHOTO_ALBUMS[index % PHOTO_ALBUMS.length] },
    locale: DEFAULT_LOCALE,
  };
});

export const fixturePhotoAlbums: Taxonomy[] = PHOTO_ALBUMS.map((album) => ({
  ...album,
}));

export const fixtureBanners: Banner[] = [
  {
    id: "banner-1",
    title: "Juegos Paranacionales",
    subtitle: "El deporte que nos mueve a todos",
    image: {
      id: "media-hero",
      url: "/images/hero-default.webp",
      alt: "Deportistas compitiendo en los Juegos Paranacionales",
    },
    cta: { label: "Ver el calendario", href: "/calendario" },
    placement: "home-hero",
    order: 0,
  },
];

export const fixtureNavigation: Navigation[] = [
  {
    location: "header",
    items: [
      { id: "nav-home", label: "Inicio", href: "/" },
      { id: "nav-news", label: "Noticias", href: "/noticias" },
      { id: "nav-calendar", label: "Calendario", href: "/calendario" },
      { id: "nav-results", label: "Resultados", href: "/resultados" },
    ],
  },
  {
    location: "footer",
    items: [
      { id: "nav-about", label: "Acerca de", href: "/acerca-de" },
      { id: "nav-faq", label: "Preguntas frecuentes", href: "/faq" },
      { id: "nav-terms", label: "Términos y condiciones", href: "/terminos" },
    ],
  },
];

export const fixtureFaqs: Faq[] = [
  {
    id: "faq-1",
    question: "¿Quién puede participar en los Juegos Paranacionales?",
    answer: plain(
      "Pueden participar los deportistas avalados por su liga departamental que cuenten con clasificación funcional vigente.",
    ),
    group: "general",
  },
  {
    id: "faq-2",
    question: "¿Cómo consulto los resultados de una competencia?",
    answer: plain(
      "Los resultados se publican en la sección de resultados al cierre de cada jornada.",
    ),
    group: "general",
  },
];

export const fixtureOrganizations: Organization[] = [
  {
    id: "org-1",
    name: "Comité Paralímpico Colombiano",
    description: "Organismo rector del deporte paralímpico en el país.",
  },
];
