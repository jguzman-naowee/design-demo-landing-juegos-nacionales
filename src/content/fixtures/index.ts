import { DEFAULT_LOCALE } from "@/i18n/locales";
import type {
  Banner,
  Faq,
  Navigation,
  Organization,
  Post,
  RichText,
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
];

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
