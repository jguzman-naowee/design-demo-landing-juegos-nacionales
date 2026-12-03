/**
 * Contenido editorial de la página «Historia de los juegos».
 *
 * PROVISIONAL (etapa de diseño): vive en el módulo, tipado y local, como una
 * fixture. Cuando el CMS Central gestione la historia, esto migra al flujo
 * `CMS → DTO → adapter → content/types` y los componentes pasan a importar de
 * ahí. Mientras tanto, es la fuente única de las dos propuestas de esta sección.
 *
 * Fuente: documento «Historia Nacionales» (Comité Organizador). Se respeta la
 * anotación de no inventar significado por-elemento del logotipo: la identidad se
 * describe solo en los términos publicados oficialmente.
 */

/**
 * Naturaleza de cada hito. Codifica visualmente las DOS competencias —
 * Nacionales y Paranacionales— más los hitos institucionales, con un acento por
 * tipo. Los Paranacionales tienen su propio tipo a propósito: su nacimiento (Ley
 * 582 de 2000) es un hito fundacional independiente, no una nota al pie de los
 * Nacionales.
 */
export type MilestoneKind = "nacionales" | "paranacionales" | "hito";

export interface MilestoneFact {
  value: string;
  label: string;
}

/**
 * Slot de imagen del hito. El archivo lo entrega el negocio con el nombre exacto
 * de `src`; mientras no exista, `ready` queda en `false` y la tarjeta pinta un
 * marcador con el nombre esperado en vez de una imagen rota.
 */
export interface MilestoneImage {
  src: string;
  alt: string;
  ready?: boolean;
  /**
   * Cómo encaja la pieza en el slot. Las fotografías van a `cover` (llenan el
   * recuadro); los logotipos, afiches y estampillas van a `contain` para no
   * recortarlos ni deformarlos: se muestran completos sobre una superficie tenue.
   * Por defecto, `cover`.
   */
  fit?: "cover" | "contain";
  /**
   * Dimensiones naturales del archivo. Obligatorias en las piezas `contain`: la
   * lámina se ajusta al alto exacto de la pieza, sin aire dentro. Las de `cover`
   * no las necesitan (se montan con `fill`).
   */
  width?: number;
  height?: number;
  /** Figura recortada (PNG con transparencia): va completa sobre el tinte del hito. */
  cutout?: boolean;
  /** Foto de escenario bajo la figura recortada; va con velo de marca. */
  backdrop?: string;
}

export interface Milestone {
  /** Ancla estable para navegación interna (`#hito-1928`). */
  id: string;
  /** Año o rango tal como se muestra. */
  year: string;
  /** Sede o lugar del hito, cuando aplica. */
  place?: string;
  kind: MilestoneKind;
  /** Titular corto del hito. */
  title: string;
  /** Cuerpo del hito. */
  body: string;
  /** Cifras destacadas (grandes números de la tarjeta de detalle). */
  facts?: MilestoneFact[];
  /** Frase de cierre enfatizada (las líneas en negrita del documento). */
  note?: string;
}

/**
 * Rótulo y clases de acento por tipo de hito. Clases literales completas para que
 * el escáner de Tailwind las conserve (no se pueden componer dinámicamente).
 */
export const KIND_META: Record<
  MilestoneKind,
  {
    label: string;
    /** Punto/nodo del riel o de la espina. */
    dot: string;
    /** Chip de año activo. */
    chipActive: string;
    /** Texto del acento. */
    text: string;
    /** Superficie tenue para la etiqueta de tipo. */
    soft: string;
    /**
     * Fondo del panel de imagen cuando la pieza va en `contain` (logotipos,
     * afiches, estampillas). Solo el color de fondo: la pieza se monta encima
     * como lámina blanca, así el panel no se lee como un vacío blanco.
     */
    panel: string;
    /** Borde/anillo del acento. */
    border: string;
  }
> = {
  // Etiquetas con tinta oscura: el acento sobre su tinte no llega a 4.5:1 en 12px.
  nacionales: {
    label: "Juegos Nacionales",
    dot: "bg-green-500",
    chipActive: "bg-green-500 text-white",
    text: "text-green-500",
    soft: "bg-success-50 text-green-500-dark",
    panel: "bg-success-50",
    border: "border-green-500",
  },
  paranacionales: {
    label: "Juegos Paranacionales",
    dot: "bg-accent-green",
    chipActive: "bg-accent-green text-white",
    text: "text-accent-green-strong",
    soft: "bg-success-50 text-green-500-dark",
    panel: "bg-success-50",
    border: "border-accent-green",
  },
  // `warning` y no `brand-accent-dark` en el texto: aquel no llega a 3:1 ni en el año grande.
  hito: {
    label: "Hito",
    dot: "bg-brand-accent",
    chipActive: "bg-brand-accent text-neutral-900",
    text: "text-warning",
    soft: "bg-warning-50 text-medal-gold-ink",
    panel: "bg-warning-50",
    border: "border-brand-accent",
  },
};

export const MILESTONES: Milestone[] = [
  {
    id: "hito-1928",
    year: "1928",
    place: "Cali",
    kind: "nacionales",
    title: "El comienzo",
    body: "Los primeros Juegos Nacionales se inauguraron el 19 de diciembre de 1928 en Cali, bajo el nombre de Juegos Olímpicos Nacionales.",
    facts: [
      { value: "12", label: "delegaciones" },
      { value: "300", label: "deportistas" },
      { value: "7", label: "deportes" },
    ],
  },
  {
    id: "hito-1932",
    year: "1932",
    place: "Medellín",
    kind: "nacionales",
    title: "Medellín toma el relevo",
    body: "Cuatro años después, Medellín recibió la segunda edición. Los Juegos comenzaron a crecer y a consolidarse como un encuentro deportivo nacional.",
    facts: [
      { value: "600", label: "deportistas" },
      { value: "9", label: "departamentos" },
      { value: "8", label: "deportes" },
    ],
  },
  {
    id: "hito-1935",
    year: "1935 – 1941",
    place: "Barranquilla · Manizales · Bucaramanga",
    kind: "nacionales",
    title: "Los Juegos se transforman",
    body: "En este periodo el evento pasó de llamarse Juegos Olímpicos Nacionales a Juegos Atléticos Nacionales, mientras aumentaban las delegaciones, los participantes y las disciplinas.",
  },
  {
    id: "hito-1968",
    year: "1968",
    kind: "hito",
    title: "Nace Coldeportes",
    body: "Con la creación de Coldeportes en 1968, la entidad asumió la organización y el montaje general de los Juegos Nacionales, consolidando la responsabilidad del Estado en el desarrollo de estas justas.",
    note: "Un momento clave en la historia de los Juegos.",
  },
  {
    id: "hito-1988",
    year: "1988",
    place: "Armenia",
    kind: "nacionales",
    title: "Los Juegos se descentralizan",
    body: "El Decreto 2845 de 1984 estableció la descentralización de los Juegos, efectiva desde 1988. La edición de ese año, con sede principal en Armenia, marcó la aparición de las subsedes.",
    note: "Los Juegos dejaron de ser responsabilidad de una sola ciudad y comenzaron a convertirse en un proyecto regional.",
  },
  {
    id: "hito-2000",
    year: "2000",
    kind: "paranacionales",
    title: "El nacimiento de los Paranacionales",
    body: "La Ley 582 de 2000 creó los Juegos Paranacionales y estableció que debían realizarse inmediatamente después de los Juegos Nacionales y en la misma sede, compartiendo su estructura y logística.",
    note: "Un nuevo capítulo para la inclusión deportiva en Colombia.",
  },
  {
    id: "hito-2004",
    year: "2004",
    place: "Bogotá",
    kind: "paranacionales",
    title: "Primera edición de los Paranacionales",
    body: "La primera edición de los Juegos Paranacionales se realizó en Bogotá. Desde entonces se convirtieron en parte fundamental del calendario deportivo colombiano.",
    facts: [
      { value: "27+", label: "regionales" },
      { value: "1.213", label: "deportistas" },
      { value: "12", label: "deportes" },
    ],
  },
  {
    id: "hito-2012",
    year: "2012",
    place: "Córdoba",
    kind: "nacionales",
    title: "Córdoba entra en la historia",
    body: "En 2012, Córdoba fue una de las sedes de los XIX Juegos Nacionales y III Juegos Paranacionales, junto con Norte de Santander y Cauca.",
  },
  {
    id: "hito-2023",
    year: "2023",
    place: "Eje Cafetero",
    kind: "nacionales",
    title: "El Eje Cafetero recibe las justas",
    body: "Caldas, Quindío y Risaralda acogieron los XXII Juegos Nacionales y VI Juegos Paranacionales, continuando la tradición de llevar el máximo evento multideportivo del país a diferentes territorios.",
  },
  {
    id: "hito-2024",
    year: "2024",
    place: "Córdoba y Sucre",
    kind: "hito",
    title: "Córdoba y Sucre, elegidos sede",
    body: "El 22 de agosto de 2024, el presidente de la República anunció oficialmente a Córdoba y Sucre como sedes conjuntas de los XXIII Juegos Nacionales, los VII Juegos Paranacionales y los II Juegos Nacionales Juveniles de 2028.",
  },
  {
    id: "hito-2027",
    year: "2027",
    place: "Córdoba y Sucre",
    kind: "hito",
    title: "Estamos listos",
    body: "Córdoba y Sucre están listos para recibir a Colombia: los XXIII Juegos Nacionales y los VII Juegos Paranacionales abren sus puertas en 2027.",
  },
];

/**
 * Slots de imagen por hito. El negocio entrega cada archivo en `public/` con el
 * nombre exacto del `src`. Al llegar el archivo, se pone `ready: true` (o se
 * genera con un helper) y la tarjeta lo pinta; entretanto se muestra el marcador.
 */
export const MILESTONE_IMAGES: Record<string, MilestoneImage> = {
  "hito-1928": {
    src: "/images/historia/1928.png",
    alt: "Equipo de fútbol Tufua F.B.C. en los primeros Juegos Nacionales — Cali, 1928.",
    ready: true,
  },
  "hito-1932": {
    src: "/images/historia/1932.png",
    alt: "Abanderadas en el desfile inaugural de unos Juegos Nacionales.",
    ready: true,
  },
  "hito-1935": {
    src: "/images/historia/1935-1941.png",
    alt: "Afiche «Santander Olímpico» de la época en que los Juegos pasaron a llamarse Juegos Atléticos Nacionales.",
    ready: true,
    fit: "contain",
    width: 278,
    height: 323,
  },
  "hito-1968": {
    src: "/images/historia/1968.png",
    alt: "Logotipo de Coldeportes, entidad creada en 1968.",
    ready: true,
    fit: "contain",
    width: 250,
    height: 131,
  },
  "hito-1988": {
    src: "/images/historia/1988.png",
    alt: "Mosaico «Armenia 88» en la tribuna durante la inauguración de los Juegos Nacionales de 1988.",
    ready: true,
  },
  "hito-2000": {
    src: "/images/historia/2000.png",
    alt: "Deportista de atletismo en silla de ruedas compitiendo en los Juegos Paranacionales.",
    ready: true,
  },
  "hito-2004": {
    src: "/images/historia/2004.png",
    alt: "Afiche de los XVII Juegos Deportivos Nacionales — Soacha, Cundinamarca, 2004.",
    ready: true,
    fit: "contain",
    width: 399,
    height: 501,
  },
  "hito-2012": {
    src: "/images/historia/2012.png",
    alt: "Estampilla conmemorativa de los XIX Juegos Nacionales y III Paranacionales, 2012.",
    ready: true,
    fit: "contain",
    width: 307,
    height: 400,
  },
  "hito-2023": {
    src: "/images/historia/2023.png",
    alt: "Logotipo «Eje Cafetero 2023» de los XXII Juegos Nacionales y VI Paranacionales.",
    ready: true,
    fit: "contain",
    width: 1200,
    height: 1200,
  },
  "hito-2024": {
    src: "/images/historia/2024.png",
    alt: "Logotipo oficial de los XXIII Juegos Nacionales y VII Paranacionales — Córdoba–Sucre 2027.",
    ready: true,
    fit: "contain",
    width: 405,
    height: 720,
  },
  // Naki saludando y no con el arco: el cierre de la página, justo debajo, ya usa esa pose.
  "hito-2027": {
    src: "/images/hero/pajaro-saludo.webp",
    alt: "Naki, el personaje oficial de los Juegos Córdoba–Sucre 2027: una garza Agamí con gorra y camiseta que saluda con el ala.",
    ready: true,
    cutout: true,
    backdrop: "/images/hero/fondo.webp",
  },
};

/**
 * Intro del hero. El h1 va aparte para no repetirlo.
 */
export const HISTORIA_INTRO = {
  eyebrow: "Historia de los juegos",
  title: "Los Juegos que reúnen a Colombia",
  lead: "Una historia que comenzó hace casi un siglo y que en 2027 vuelve a reunir a Colombia alrededor del deporte.",
  paragraphs: [
    "Los Juegos Deportivos Nacionales son el máximo evento deportivo de Colombia en categoría abierta. Además de reunir a los mejores atletas del país, hacen parte del ciclo de preparación y selección de los deportistas que representan a Colombia en competencias internacionales.",
    "Los Juegos Paranacionales, por su parte, nacieron como una apuesta por la inclusión deportiva. Fueron creados mediante la Ley 582 de 2000 y su primera edición se realizó en Bogotá en 2004.",
  ],
  /** Ancla del cierre 2027 (destino del hipervínculo del hero). */
  seatAnchor: "edicion-2027",
  /** Rótulo del botón resaltado que salta a la edición 2027. */
  seatCtaLabel: "Edición 2027",
  seatSentence: "Córdoba y Sucre serán sede conjunta de la XXIII edición de los Juegos Nacionales y de la VII edición de los Juegos Paranacionales.",
} as const;

/**
 * Cierre: la edición 2027 y su identidad.
 *
 * Sobre la identidad se dice solo lo publicado oficialmente (movimiento,
 * encuentro, participación + colores y energía del Caribe). No se atribuye
 * significado a cada elemento del logotipo, que la fuente oficial no detalla.
 *
 * La mascota se fue a `modules/mascota/data.ts`, que es su propia sección desde
 * HU-CO-10. Aquí queda el enlace, no una copia del texto.
 */
export const EDICION_2027 = {
  title: "Córdoba – Sucre 2027",
  lead: "Córdoba y Sucre serán sede conjunta de la XXIII edición de los Juegos Nacionales y de la VII de los Juegos Paranacionales.",
  identity: {
    title: "Una nueva identidad para una nueva historia",
    paragraphs: [
      "En agosto de 2025 se abrió una convocatoria nacional para construir la imagen oficial y el personaje de los Juegos Córdoba–Sucre 2027.",
      "El 22 de octubre de 2025, durante el V Comité Organizador en Montería, se presentaron oficialmente la imagen visual y el personaje de los Juegos Nacionales y Paranacionales Córdoba–Sucre 2027.",
      "La identidad utiliza un símbolo compuesto por figuras abstractas en movimiento, acompañado por los colores verde, rojo, amarillo y azul. Visualmente transmite movimiento, encuentro y participación, y conecta la identidad deportiva con la energía del Caribe.",
    ],
  },
  /** Puente a la sección propia de la mascota. */
  mascotLink: {
    label: "Conoce el personaje",
    href: "/personaje",
  },
  closing: "Hoy, Colombia ya está en camino a Córdoba y Sucre.",
} as const;
