import { DEFAULT_LOCALE } from "@/i18n/locales";
import { titleCase } from "@/lib/format";
import type {
  Banner,
  DocumentFile,
  EntityEditorial,
  Faq,
  Navigation,
  Organization,
  Photo,
  PlainParagraph,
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

const plain = (...paragraphs: PlainParagraph[]): RichText => ({
  format: "plain",
  paragraphs,
});

/**
 * Párrafo de apertura o entradilla: la línea de lugar y fecha con la que abren
 * las notas, o la frase que introduce lo que viene después. Se pinta en semibold.
 */
const lead = (text: string): PlainParagraph => ({ text, emphasis: "lead" });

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
 * Origen de las fechas del relleno: un día antes de la nota real más antigua.
 *
 * El relleno tiene que quedar SIEMPRE por detrás de las notas reales. Antes las
 * fechas se derivaban del índice y caían repartidas por 2026, más nuevas que las
 * dos notas reales: con el listado ordenado de más nueva a más vieja, la portada
 * —que pide solo dos— mostraba contenido de demostración y las notas de verdad no
 * aparecían en ningún sitio.
 */
const FILLER_ORIGIN = Date.parse("2025-05-15T12:00:00.000Z");
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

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
// Sin usar mientras `fixturePosts` deje fuera el relleno. Se conserva —y se calla
// el aviso— porque volver a activarlo es descomentar una línea allí.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const filler: Post[] = FILLER_TITLES.map((title, index) => {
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
    publishedAt: new Date(FILLER_ORIGIN - index * WEEK_MS).toISOString(),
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
    // La entradilla no repite la línea de fecha y ciudad: la tarjeta del listado
    // ya imprime `location` y `publishedAt` justo encima, y salía dos veces —con
    // dos ciudades distintas, además, porque la nota está fechada en Sincelejo.
    excerpt:
      "El compromiso de Colombia con sus atletas para ofrecerles los mejores eventos es el impulso con el que avanzan la planeación y organización de los XXIII Juegos Deportivos Nacionales y VII Paranacionales.",
    hero: {
      id: "media-escenario-estadio",
      url: "/images/escenarios/prueba-estadio.jpg",
      alt: "Estadio de cubierta blanca y torre de iluminación, uno de los escenarios proyectados para los Juegos",
      width: 1000,
      height: 666,
    },
    content: plain(
      lead("Sincelejo, mayo 16 de 2025"),
      "El compromiso de Colombia con sus atletas para ofrecerles los mejores eventos, es el suficiente impulso con el que avanzan la planeación y organización de los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales Córdoba Sucre 2027.",
      "La ministra del Deporte, Patricia Duque, lo evidenció en el segundo comité organizador del certamen multideportivo más importante del país, que se cumplió este viernes en el centro comercial Guacarí de la capital de Sucre.",
      "En el comité, el área técnica del ministerio presentó la ruta para comprometer los recursos, que incluye los proyectos de infraestructura; la justificación técnica y económica; el aval fiscal de CONFIS; el documento CONPES; el trámite de vigencias futuras excepcionales y la firma de convenios.",
      "En cuanto a infraestructura, se revisó el estado de los cuatro proyectos iniciales presentados por cada sede, con financiación de esta cartera: coliseo de Pelotas en Tolú; adecuación del estadio de fútbol de Sincelejo; coliseo de voleibol en Ciénaga de Oro y parque de raquetas en Montería.",
      "Dentro de la proyección de los Juegos, están contemplados un total de 47 escenarios en las sedes y subsedes de Córdoba y Sucre, bajo los ítems de construcción, mejoramiento y puesta a punto.",
      "Se presentaron igualmente los balances de las visitas técnicas a algunos escenarios y el aval de las federaciones nacionales. Inicialmente, se estableció que el surf se disputará en San Bernardo del Viento, el campeonato de taekwondo en Sincelejo, mientras que la prueba cross country de MTB se haría en el Batallón de Infantería de Marina de Coveñas, la de downhill está por definirse y el campeonato de canotaje recibió el visto bueno para la Ciénaga de Betancí.",
      "También se avanza favorablemente en los instructivos de competencia y se confirmó la inclusión del hapkido en la Carta Fundamental de los Juegos y de igual manera, al porrismo como deporte de exhibición.",
      "“Es fundamental la articulación de todos los entes para que sigamos avanzando en la organización; por eso es importante resaltar cómo estos dos departamentos trabajan de la mano para que esta región haga unos grandes Juegos. Un mensaje de hermandad y compromiso para Colombia”, dijo la ministra Duque.",
      "El trabajo en equipo como mensaje de región y país, destacó la jefe de cartera en la instalación, donde estuvo acompañada de Lucy García, gobernadora de Sucre; Erasmo Zuleta, gobernador de Córdoba; Yahir Acuña, alcalde de Sincelejo y José Aldiver García, presidente del Comité Paralímpico Colombiano.",
      "Los Juegos Deportivos Nacionales llegarán a Córdoba y Sucre a su edición número 23, mientras los Paranacionales cumplirán la séptima. Los mejores atletas del país se alistan desde ya para vivir y disfrutar de su evento máximo.",
    ),
    tags: [{ id: "tag-3", name: "Sedes", slug: "sedes" }],
    category: { id: "cat-1", name: "Noticias", slug: "noticias" },
    author: { id: "author-1", name: "Fabián Rozo", role: "Prensa Mindeporte" },
    publishedAt: "2025-05-16T14:00:00.000Z",
    // La nota está fechada en Sincelejo, no en Bogotá: era lo que contradecía a su
    // propia entradilla en la tarjeta del listado.
    location: "Sincelejo",
    status: "published",
    locale: DEFAULT_LOCALE,
  },
  {
    id: "post-2",
    slug: "comunicado-reglamentacion-juegos-deportivos-nacionales",
    title:
      "Comunicado sobre la reglamentación de los XXIII Juegos Deportivos Nacionales y VII Paranacionales 2027",
    // Decía "en proceso de reglamentación", que es lo contrario de lo que dice el
    // comunicado: ya están reglamentados, y por eso lo publican.
    excerpt:
      "El Ministerio del Deporte informa que los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales 2027 se encuentran reglamentados mediante las resoluciones No.001258 de diciembre 24 de 2024 y 000381 del 9 de junio de 2025.",
    hero: {
      id: "media-noticia-2",
      url: "/Media/Noticias/noticia-2.png",
      alt: "Pieza gráfica con el texto Comunicado oficial del Ministerio del Deporte",
      width: 1416,
      height: 898,
    },
    content: plain(
      lead("Bogotá D.C, abril 16 de 2026"),
      lead("El Ministerio del Deporte se permite informar a la opinión pública que:"),
      "En virtud a lo previsto en el artículo 27 del decreto 1228 de 1995, los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales 2027 se encuentran reglamentados mediante las resoluciones No.001258 -de diciembre 24 de 2024- y 000381 del 9 de junio de 2025, cuyo marco normativo y convocatoria de deportes obedece, tanto a la estrategia de posicionamiento y liderazgo deportivo del país, como a criterios de cumplimiento de principios de derecho social, universalidad, participación comunitaria, integración funcional, democratización y ética deportiva.",
      "Así mismo se consideran variables subyacentes los fallos judiciales, las demandas de derechos adquiridos y el análisis particular de la naturaleza, no solo general sino específica, de los deportes convocados, entendiéndose éstos como estructuras de competencia bajo criterios técnicos y científicos eminentemente diferentes.",
      "Por lo anterior, la definición de pruebas y medallas en disputa se desarrolla mediante el consenso con los responsables en materia técnica deportiva, dentro del territorio, como son las Federaciones Deportivas Nacionales, en función a lo previsto en el artículo 11º del Decreto 1228 de 1995.",
      "En consecuencia, se consideran inexactas las interpretaciones sobre la coherencia y equidad en los criterios, dado que desdibujan la estructura diferencial y particular de cada disciplina que, en ningún caso, bajo los reglamentos internacionales, pueden equipararse en su estudio y desarrollo técnico.",
      "En cuanto a los derechos de petición suscritos por Indeportes Antioquia, los mismos se han proyectado y respondido en los términos de la Ley 1755 de 2015 y en virtud de lo dispuesto en la normatividad citada.",
      "Finalmente, reafirmamos el valor y el rigor técnico de los Juegos Deportivos Nacionales y Paranacionales, reconocidos históricamente como el evento multideportivo más importante de Colombia. A lo largo de más de 20 ediciones, se han desarrollado en observancia a los principios constitucionales, legales y deportivos, consolidándose como un certamen ejemplar que promueve la formación en valores de atletas, Para atletas y de toda la comunidad del Sistema Nacional del Deporte.",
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
  // Las notas de relleno quedan fuera: el sitio muestra únicamente las dos notas
  // reales. Se descomenta para volver a tener volumen con el que probar la
  // paginación y los filtros del listado.
  // ...filler,
];

const DOCUMENT_GROUPS = {
  // El nombre visible es "Resoluciones"; la clave y el slug siguen siendo
  // `boletines` porque son la ruta y el filtro con los que ya se consulta.
  boletines: { id: "group-1", name: "Resoluciones", slug: "boletines" },
  formularios: { id: "group-2", name: "Formularios", slug: "formularios" },
  instructivos: {
    id: "group-3",
    name: "Instructivos de competencia",
    slug: "instructivos",
  },
} as const;

/** Clasificación de los reglamentos: son las pestañas de `/reglamento`. */
const SPORT_KINDS = {
  individuales: {
    id: "kind-1",
    name: "Deportes individuales",
    slug: "individuales",
  },
  conjunto: { id: "kind-2", name: "Deportes de conjunto", slug: "conjunto" },
  para: { id: "kind-3", name: "Para deportes", slug: "para" },
  otro: { id: "kind-4", name: "Otro", slug: "otro" },
} as const;

/**
 * Instructivos de competencia entregados por el negocio (31-ago-2026), uno por
 * deporte convocado. Sustituyen a los 20 reglamentos de demostración que había
 * aquí, que eran títulos inventados sobre archivos inexistentes.
 *
 * Cada fila es `[archivo, nombre visible, clasificación]`: el primero es el PDF
 * real en `public/instructivos/`; el segundo, lo que se lee en la lista, con sus
 * tildes; el tercero, la pestaña en la que cae.
 *
 * De la entrega venían 57 archivos. Cinco deportes traían dos versiones y se
 * conservó la `-v2` (ajedrez, atletismo, baloncesto 3x3, boxeo y ciclismo MTB), y
 * tres traían sufijo `-vf`, que era solo nomenclatura. Quedan 52 deportes, más los que se sumaron
 * después (al final de la lista; ver `AWAITING_INSTRUCTIVE`).
 *
 * Todos son de Juegos Nacionales: la entrega no trae para-deportes, así que la
 * pestaña «Para deportes» queda vacía hasta que lleguen los de Paranacionales.
 */
const FIXTURE_INSTRUCTIVES: [string, string, keyof typeof SPORT_KINDS][] = [
  ["actividades-subacuaticas", "Actividades subacuáticas", "individuales"],
  ["ajedrez", "Ajedrez", "individuales"],
  ["atletismo", "Atletismo", "individuales"],
  ["badminton", "Bádminton", "individuales"],
  ["baloncesto-3x3", "Baloncesto 3x3", "conjunto"],
  ["baloncesto-5x5", "Baloncesto 5x5", "conjunto"],
  ["balonmano", "Balonmano", "conjunto"],
  ["beisbol", "Béisbol", "conjunto"],
  ["bowling", "Bowling", "individuales"],
  ["boxeo", "Boxeo", "individuales"],
  ["canotaje-slalom-y-kayak-cross", "Canotaje slalom y kayak cross", "individuales"],
  ["canotaje-velocidad", "Canotaje velocidad", "individuales"],
  ["ciclismo-BMX", "Ciclismo BMX", "individuales"],
  ["ciclismo-BMX-freestyle", "Ciclismo BMX freestyle", "individuales"],
  ["ciclismo-MTB", "Ciclismo MTB", "individuales"],
  ["ciclismo-pista", "Ciclismo de pista", "individuales"],
  ["ciclismo-ruta", "Ciclismo de ruta", "individuales"],
  ["ecuestre", "Ecuestre", "individuales"],
  ["esgrima", "Esgrima", "individuales"],
  ["esqui-nautico", "Esquí náutico", "individuales"],
  ["futbol", "Fútbol", "conjunto"],
  ["futbol-sala", "Fútbol sala", "conjunto"],
  ["futbol-salon", "Fútbol de salón", "conjunto"],
  ["gimnasia", "Gimnasia", "individuales"],
  ["golf", "Golf", "individuales"],
  ["hapkido", "Hapkido", "individuales"],
  ["judo", "Judo", "individuales"],
  ["karate-do", "Karate-do", "individuales"],
  ["levantamiento-pesas", "Levantamiento de pesas", "individuales"],
  ["natacion-aguas-abiertas", "Natación en aguas abiertas", "individuales"],
  ["natacion-artistica", "Natación artística", "conjunto"],
  ["natacion-carreras", "Natación carreras", "individuales"],
  ["natacion-clavados", "Natación clavados", "individuales"],
  ["patinaje-artistico", "Patinaje artístico", "individuales"],
  ["patinaje-skateboarding", "Patinaje skateboarding", "individuales"],
  ["patinaje-velocidad", "Patinaje de velocidad", "individuales"],
  ["polo-acuatico", "Polo acuático", "conjunto"],
  ["porrismo", "Porrismo", "conjunto"],
  ["rugby", "Rugby", "conjunto"],
  ["sofbol", "Sóftbol", "conjunto"],
  ["squash", "Squash", "individuales"],
  ["surf", "Surf", "individuales"],
  ["taekwondo", "Taekwondo", "individuales"],
  ["tejo", "Tejo", "conjunto"],
  ["tenis", "Tenis", "individuales"],
  ["tenis-mesa", "Tenis de mesa", "individuales"],
  ["tiro-con-arco", "Tiro con arco", "individuales"],
  ["tiro-deportivo", "Tiro deportivo", "individuales"],
  ["triatlon", "Triatlón", "individuales"],
  ["vela", "Vela", "individuales"],
  ["voleibol-coliseo", "Voleibol de coliseo", "conjunto"],
  ["voleibol-playa", "Voleibol de playa", "conjunto"],
  // Altas posteriores, siempre al final: el orden siembra los datos simulados.
  ["lucha", "Lucha", "individuales"],
];

/**
 * Deportes convocados cuyo instructivo no ha llegado: existen en el sitio pero sin manual.
 * Al llegar, el PDF va a `public/instructivos/<slug>.pdf` y el slug sale de aquí.
 */
const AWAITING_INSTRUCTIVE = new Set<string>();

/** Instructivos entregados después del lote del 11-ago, con su fecha real (Lucha: correo PMO, 02-dic). */
const LATE_DELIVERY: Record<string, string> = { lucha: "2026-12-02T12:00:00.000Z" };

/**
 * Los deportes de «Deportes y manuales», para quien necesite la lista sin los
 * documentos (hoy, el modelo de la final en `modules/competition`).
 */
export const INSTRUCTIVE_SPORTS = FIXTURE_INSTRUCTIVES.map(
  ([slug, name, kind]) => ({ slug, name: titleCase(name), isTeam: kind === "conjunto" }),
);

/** Cinco deportes publican el instructivo base y, aparte, su modificación (que es el `<slug>.pdf`). */
const WITH_AMENDMENT = new Set(["ajedrez", "atletismo", "baloncesto-3x3", "boxeo", "ciclismo-MTB"]);

/**
 * Los PDF se sirven desde `public/instructivos/` y NO desde `/documentos/`, que
 * es la carpeta que `isUnpublishedAsset` da por pendiente. Estos existen, así que
 * el enlace tiene que abrir.
 */
export const fixtureInstructives: DocumentFile[] = FIXTURE_INSTRUCTIVES.map(
  ([file, rawSport, kind], index) => {
    const sport = titleCase(rawSport);
    return {
    id: `instructive-${index + 1}`,
    // El deporte va primero: es lo que se busca con la vista y lo que distingue
    // una fila de otra. Empezando por «Instructivo de competencia» las 52 filas
    // arrancaban igual y había que leer hasta la mitad para saber cuál era.
    title: `${sport} - Instructivo de competencia 2027`,
    url: WITH_AMENDMENT.has(file)
      ? `/instructivos/instructivo-competencia-jdn-2027-${file.toLowerCase()}.pdf`
      : `/instructivos/${file}.pdf`,
    publishedAt: LATE_DELIVERY[file] ?? "2026-08-11T12:00:00.000Z",
    group: { ...DOCUMENT_GROUPS.instructivos },
    category: { ...SPORT_KINDS[kind] },
    // El nombre del archivo ya ES el slug del deporte, así que da también el
    // icono de la fila sin abrir una segunda lista que mantener en paralelo.
    sportSlug: file,
    sportName: sport,
    locale: DEFAULT_LOCALE,
  };
  },
).filter((document) => !AWAITING_INSTRUCTIVE.has(document.sportSlug!));


/**
 * Base de los documentos legales en CloudFront.
 *
 * Estos sí existen: son los dos PDF que reglamentan los Juegos. El resto de los
 * enlaces del sitio sigue apuntando a `/documentos/`, que no está publicado, y por
 * eso `isUnpublishedAsset` los desactiva; una URL absoluta como estas no pasa por
 * ese filtro y el enlace queda activo.
 */
const LEGAL_BASE =
  "https://d362y93fgkfrg5.cloudfront.net/legal/xxiii-juegos-deportivos-nacionales";

/**
 * Resoluciones que reglamentan los Juegos.
 *
 * Sustituyen a los 22 boletines de demostración que había aquí. Aquellos servían
 * para evaluar el paginador —con ocho por página, nunca aparecía con menos—, pero
 * eran títulos inventados sobre archivos inexistentes. Con dos documentos reales el
 * paginador deja de salir; para volver a probarlo hay que añadir documentos de
 * verdad, no clonar estos.
 *
 * Las fechas son las de cada resolución, no la de publicación en el sitio: el
 * listado ordena por fecha descendente y lo que interesa comparar es cuál es la
 * más reciente.
 */
const fixtureBulletins: DocumentFile[] = [
  {
    id: "document-1",
    title: "Resolución 000381 del 9 de junio de 2025",
    url: `${LEGAL_BASE}/resolucion-000381-del-9-junio-2025.pdf`,
    publishedAt: "2025-06-09T12:00:00.000Z",
    group: { ...DOCUMENT_GROUPS.boletines },
    locale: DEFAULT_LOCALE,
  },
  {
    id: "document-2",
    title:
      "Resolución 001258 del 24 de diciembre de 2024 — Carta Fundamental",
    url: `${LEGAL_BASE}/resolucion-001258-del-24-diciembre-de-2024-carta-fundamental.pdf`,
    publishedAt: "2024-12-24T12:00:00.000Z",
    group: { ...DOCUMENT_GROUPS.boletines },
    locale: DEFAULT_LOCALE,
  },
];

/** Todo lo descargable en una sola colección, como lo servirá el CMS. */
export const fixtureDocuments: DocumentFile[] = [
  ...fixtureBulletins,
  ...fixtureInstructives,
];

/**
 * Álbumes de la galería. Cada uno es una pestaña en `/galeria`.
 *
 * Los dos de demostración quedan comentados a la espera de los álbumes reales.
 * "General" además chocaba con la pestaña que no filtra —que se llama igual—, así
 * que salían dos pestañas idénticas y las dos marcadas como página actual.
 *
 * Sin álbumes, la galería se queda con esa única pestaña y todas las fotos dentro.
 */
const PHOTO_ALBUMS: Taxonomy[] = [
  { id: "album-1", name: "Escenarios", slug: "escenarios" },
  // Sin fotos hasta que llegue el material oficial: muestra su estado vacío.
  { id: "album-2", name: "Implementación deportiva", slug: "implementacion-deportiva" },
];

/*
 * Aquí vivían unas proporciones inventadas —verticales, cuadradas, alargadas— con
 * las que evaluar la mampostería. Se van con las fichas duplicadas: declaraban un
 * alto que el archivo no tiene, así que `object-cover` recortaba la imagen para
 * cuadrar con una forma falsa. Cada foto usa ahora sus medidas reales; la variedad
 * de la rejilla saldrá de tener fotos de verdad.
 */

/**
 * Fotos reales de la galería, en el orden en que deben salir.
 *
 * El título y el `alt` describen lo que se ve en cada archivo, no una etiqueta
 * genérica: media galería son piezas gráficas y no fotografías de competencia, y
 * llamar "Atletismo" al emblema del evento dejaba el pie contradiciendo la imagen
 * —y el `alt`, mintiendo a quien no la ve—.
 */
const GALLERY_SOURCES = [
  // Fotos de stock (Pexels, licencia libre) de deportes, mientras llegan las de los Juegos.
  {
    id: "pexels-natacion",
    url: "/images/galeria/natacion.jpg",
    title: "Natación en competencia",
    alt: "Nadador de estilo libre con gorro rojo avanzando entre salpicaduras, junto a una línea de corcho amarilla y roja",
    width: 1200,
    height: 1800,
  },
  {
    id: "pexels-atletismo",
    url: "/images/galeria/atletismo.jpg",
    title: "Atletismo en pista",
    alt: "Atleta corriendo una curva de la pista roja de un estadio con las tribunas vacías al fondo",
    width: 1200,
    height: 1800,
  },
  {
    id: "pexels-ciclismo",
    url: "/images/galeria/ciclismo.jpg",
    title: "Ciclismo en ruta",
    alt: "Pelotón de ciclistas con camisetas rojas y blancas pedaleando por una carretera junto a colinas",
    width: 1200,
    height: 836,
  },
  {
    id: "pexels-baloncesto",
    url: "/images/galeria/baloncesto.jpg",
    title: "Baloncesto 3x3",
    alt: "Jugador de espaldas con camiseta azul número 10 sostiene el balón detrás de la cabeza en una cancha exterior",
    width: 1200,
    height: 800,
  },
  {
    id: "pexels-boxeo",
    url: "/images/galeria/boxeo.jpg",
    title: "Boxeo",
    alt: "Dos boxeadores con casco y guantes intercambian golpes dentro del cuadrilátero",
    width: 1200,
    height: 800,
  },
  {
    id: "pexels-futbol",
    url: "/images/galeria/futbol.jpg",
    title: "Fútbol",
    alt: "Dos jugadores, uno de rojo y otro de azul, disputan el balón sobre el césped",
    width: 1200,
    height: 900,
  },
  {
    id: "pexels-pesas",
    url: "/images/galeria/pesas.jpg",
    title: "Levantamiento de pesas",
    alt: "Deportista levantando una barra con discos rojos y verdes por encima de la cabeza durante un intento",
    width: 1200,
    height: 1800,
  },
  {
    id: "media-gallery-1",
    url: "/Media/Noticias/noticia-2.png",
    title: "Comunicado oficial del Ministerio del Deporte",
    alt: "Pieza gráfica con el texto Comunicado oficial del Ministerio del Deporte",
    width: 1416,
    height: 898,
  },
  {
    id: "media-gallery-3",
    url: "/images/gallery-example4.png",
    title: "Emblema de los Juegos",
    alt: "Emblema de los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales, Córdoba y Sucre 2027",
    width: 320,
    height: 216,
  },
  {
    id: "media-gallery-4",
    url: "/images/gallery-example3.png",
    title: "Córdoba y Sucre, rumbo a 2027",
    alt: "Montaje de deportistas de Córdoba y Sucre con el lema ¡Vamos por los Juegos Nacionales 2027!",
    width: 320,
    height: 216,
  },
  {
    id: "media-gallery-5",
    url: "/images/gallery-example-2.png",
    title: "Rueda de prensa de los Juegos",
    alt: "Tres voceros de los Juegos en la mesa de una rueda de prensa; la del centro habla por micrófono ante el telón del evento",
    width: 900,
    height: 600,
  },
  {
    id: "media-gallery-6",
    url: "/images/gallery-example.png",
    title: "Recorrido por los escenarios",
    album: "escenarios",
    alt: "Dos integrantes del comité organizador conversando sobre una cancha de fútbol",
    width: 320,
    height: 216,
  },
] as const;

/**
 * Una ficha por imagen disponible, sin repetir.
 *
 * Antes eran doce fichas sobre seis archivos, para dar volumen a la mampostería y
 * poder probar la paginación. El precio era que cada foto salía dos veces, y en
 * una galería eso no se lee como relleno de mock sino como un error del sitio: la
 * misma imagen dos veces con dos títulos y dos formas distintas.
 *
 * Con seis fotos y `PHOTOS_PER_PAGE = 8` la galería cabe en una sola página, así
 * que el botón "Ver más fotos" no aparece. Para volver a ejercitar ese camino, lo
 * honesto es añadir archivos nuevos a `GALLERY_SOURCES`, no clonar los que hay.
 */
export const fixturePhotos: Photo[] = GALLERY_SOURCES.map((source, index) => {
    // Cada foto declara su álbum; sin él cae en la pestaña general.
    const slug = "album" in source ? source.album : undefined;
    const album = PHOTO_ALBUMS.find((item) => item.slug === slug);

    return {
      id: `photo-${index + 1}`,
      title: source.title,
      media: {
        id: `${source.id}-photo-${index + 1}`,
        url: source.url,
        alt: source.alt,
        // Medidas reales del archivo: son las que evitan el salto de layout y las
        // que dicen la verdad sobre la resolución de cada imagen.
        width: source.width,
        height: source.height,
      },
      publishedAt: "2025-10-20T12:00:00.000Z",
      // Sin álbumes definidos la foto se queda sin álbum, que es un caso válido
      // del modelo: cae en la pestaña que no filtra.
      album: album && { ...album },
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
    cta: { label: "Ver el calendario", href: "/calendario-resultados" },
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
      { id: "nav-calendar", label: "Calendario", href: "/calendario-resultados" },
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

/**
 * Lo editorial de las fichas, por `tipo:slug`. PROVISIONAL: textos generales de
 * 10 deportes, hasta que el Ministerio los redacte en el CMS. Sin entrada, la ficha
 * muestra solo lo operativo y el estado vacío de cada sección.
 */
export const fixtureEntityEditorial: Record<string, EntityEditorial> = {
  "sport:atletismo": {
    description: plain("Reúne carreras, saltos y lanzamientos que se miden en tiempo, distancia o altura. Se compite en pista y en campo, por categorías de edad y rama."),
    competitionSystem: plain("Las carreras se disputan por series y una final; los saltos y lanzamientos, por intentos, y gana la mejor marca."),
    rulesSummary: plain("Gana quien logra el mejor tiempo, altura o distancia. Una salida adelantada o pisar la línea puede invalidar el intento."),
  },
  "sport:natacion-carreras": {
    description: plain("Pruebas de velocidad y fondo en piscina, en los cuatro estilos: libre, espalda, pecho y mariposa, además de relevos y combinados."),
    competitionSystem: plain("Cada prueba tiene series clasificatorias, semifinales y una final."),
    rulesSummary: plain("Gana quien toca primero la pared, nadando el estilo de la prueba."),
  },
  "sport:ciclismo-ruta": {
    description: plain("Pruebas en carretera, en línea y contrarreloj. Gana quien cruza primero la meta o quien marca el mejor tiempo en la ruta."),
    competitionSystem: plain("Se corre en una sola jornada por categoría: en línea, por orden de llegada; contrarreloj, por el mejor tiempo."),
    rulesSummary: plain("El casco es obligatorio y se debe seguir el recorrido marcado."),
  },
  "sport:ciclismo-pista": {
    description: plain("Se corre en velódromo, en pruebas de velocidad, persecución y puntos. Cada prueba se define por tiempo o por posición de llegada."),
    competitionSystem: plain("Rondas de clasificación y finales dentro del velódromo."),
    rulesSummary: plain("El casco es obligatorio; el resultado sale del tiempo o de la posición de llegada."),
  },
  "sport:baloncesto-5x5": {
    description: plain("Dos equipos de cinco jugadores se enfrentan en cuatro tiempos. Gana el que anota más puntos al terminar el partido."),
    competitionSystem: plain("Fase de grupos y luego eliminatorias hasta la final."),
    rulesSummary: plain("Cuatro tiempos de diez minutos, con cinco jugadores por equipo en cancha."),
  },
  "sport:baloncesto-3x3": {
    description: plain("Versión corta del baloncesto: tres jugadores por equipo y una sola canasta, en un partido breve."),
    competitionSystem: plain("Fase de grupos y eliminatorias hasta la final."),
    rulesSummary: plain("Se juega en media cancha con un solo aro; gana quien llega a 21 puntos o tiene más al cerrar los diez minutos."),
  },
  "sport:futbol": {
    description: plain("Dos equipos se enfrentan en dos tiempos. Tras una fase de grupos, los mejores avanzan a las eliminatorias hasta la final."),
    competitionSystem: plain("Fase de grupos y eliminatorias hasta la final."),
    rulesSummary: plain("Dos tiempos de 45 minutos, con once jugadores por equipo."),
  },
  "sport:judo": {
    description: plain("Deporte de combate por categorías de peso. Gana quien proyecta a su rival, lo inmoviliza o suma más ventaja en el tiempo reglamentario."),
    competitionSystem: plain("Cuadros de eliminación por categoría de peso, con final y combate por el bronce."),
    rulesSummary: plain("Los combates se ganan por proyección, inmovilización o por la mayor ventaja al terminar el tiempo."),
  },
  "sport:boxeo": {
    description: plain("Combate por categorías de peso, en asaltos de tiempo fijo. Se define por puntos o por decisión del árbitro."),
    competitionSystem: plain("Cuadros de eliminación por categoría de peso hasta la final."),
    rulesSummary: plain("Combates en asaltos de tiempo fijo; se puntúan los golpes limpios y se prohíben los golpes bajos."),
  },
  "sport:voleibol-coliseo": {
    description: plain("Dos equipos separados por una red buscan que el balón toque el piso rival. Se juega al mejor de cinco sets."),
    competitionSystem: plain("Fase de grupos y eliminatorias hasta la final."),
    rulesSummary: plain("Gana el equipo que se lleva tres sets de cinco."),
  },
};
