import type { EntityEditorial, RichText } from "@/content/types";
import { INSTRUCTIVE_SPORTS } from "../fixtures";

const hash = (key: string) => [...key].reduce((total, char) => (total * 31 + char.charCodeAt(0)) >>> 0, 7);

const plain = (...paragraphs: string[]): RichText => ({ format: "plain", paragraphs });

const textOf = (value?: RichText) =>
  value?.format === "plain"
    ? value.paragraphs.map((paragraph) => (typeof paragraph === "string" ? paragraph : paragraph.text)).join(" ")
    : undefined;

// Apertura del resumen cuando la fixture no trae texto propio.
const OPENER = {
  individual: [
    (n: string) => `${n} reúne a deportistas de todas las delegaciones en pruebas individuales por rama y categoría de edad. Cada participante compite por su marca o su posición, y los mejores avanzan hasta la final.`,
    (n: string) => `En ${n} cada deportista se mide por su resultado personal: tiempo, puntos o distancia, según la prueba. Hay competencias por rama y categoría, con series previas y una final por jornada.`,
    (n: string) => `${n} se disputa en pruebas por rama y categoría. Los deportistas de cada delegación participan por turnos y los mejores resultados definen quién llega a la final y al podio de los Juegos.`,
  ],
  team: [
    (n: string) => `${n} enfrenta a equipos de las delegaciones en partidos por rama y categoría. Tras una fase inicial, los mejores clasificados avanzan a las eliminatorias hasta definir el podio de los Juegos.`,
    (n: string) => `En ${n} compiten equipos completos de cada delegación. Los partidos se juegan por rama, con fase de grupos y cruces directos, y el campeón se define en la final de los Juegos Nacionales.`,
    (n: string) => `${n} es un deporte de conjunto: cada delegación inscribe un equipo por rama y categoría, y los resultados de los partidos ordenan la tabla hasta llegar a las finales.`,
  ],
};

// Cierre del resumen: lo alarga para que siempre pase de 4 líneas y se recorte.
const CONTINUATION = {
  individual: `Las pruebas se programan durante varias jornadas en los escenarios designados para el deporte, con jueces certificados por la federación. Los resultados se publican en el calendario oficial a medida que terminan las competencias, y el medallero se actualiza al cierre de cada final.`,
  team: `Los partidos se programan durante varias jornadas en los escenarios designados para el deporte, con árbitros certificados por la federación. Los marcadores se publican en el calendario oficial al terminar cada encuentro, y el medallero se actualiza cuando se juegan las finales.`,
};

// Cuerpo del modal, después del resumen. El último párrafo (la nota de demo) va siempre.
const BODY = {
  individual: (n: string) => [
    `${n} forma parte del programa de los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales 2027. Las pruebas se organizan por rama (femenina y masculina) y por categoría de edad, de modo que cada deportista compite contra quienes tienen su misma condición y nivel.`,
    `La competencia suele arrancar con series o rondas clasificatorias. Los deportistas con mejores resultados avanzan a las siguientes instancias y, al final, se disputan las finales en las que se reparten las medallas de oro, plata y bronce. El orden y el horario de cada prueba se publican en el calendario oficial.`,
    `Antes de los Juegos, cada delegación define su equipo a partir de los resultados de sus campeonatos departamentales y de las marcas mínimas que fija la federación. Por eso en las pruebas coinciden deportistas con trayectoria internacional y jóvenes que compiten por primera vez en un evento de carácter nacional.`,
    `Durante la competencia, los jueces verifican la inscripción, el uniforme y el material de cada deportista antes de cada prueba. Cualquier reclamación sobre un resultado se presenta por escrito ante el jurado de apelación, dentro del plazo que fija el reglamento, y su decisión es definitiva.`,
    `Además de las medallas por prueba, los resultados suman puntos para la clasificación general por delegaciones. Esa tabla se consulta en el medallero de los Juegos y permite comparar el rendimiento de cada departamento en el conjunto del programa deportivo.`,
    `Cada delegación puede inscribir deportistas según lo que fija el reglamento del deporte. Las reglas completas, las modalidades y los cambios más recientes están en el manual de competencia, disponible en la sección de documentos. Este texto es un resumen de demostración y será reemplazado por el contenido oficial.`,
  ],
  team: (n: string) => [
    `${n} forma parte del programa de los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales 2027. Cada delegación inscribe equipos por rama (femenina y masculina) y por categoría, y todos se miden en los escenarios designados para el deporte.`,
    `El torneo comienza con una fase de grupos en la que cada equipo juega contra los demás de su grupo. Los mejor clasificados pasan a las eliminatorias, con partidos de cruce directo, hasta llegar a la final y al partido por el tercer puesto, donde se reparten las medallas.`,
    `Cada delegación conforma su equipo a partir de sus torneos departamentales y de las convocatorias de su liga. Las nóminas se inscriben antes del inicio de los Juegos y solo se permiten cambios por lesión o fuerza mayor, con la autorización del comité organizador.`,
    `Antes de cada partido, los árbitros revisan la nómina, los uniformes y los documentos de los jugadores. Las sanciones que se acumulan durante el torneo, como tarjetas o expulsiones, pueden impedir que un jugador participe en el siguiente encuentro.`,
    `La posición final de cada equipo suma puntos para la clasificación general por delegaciones. Esa tabla se consulta en el medallero de los Juegos y permite comparar el rendimiento de cada departamento en el conjunto del programa deportivo.`,
    `Los criterios de desempate, el número de jugadores por equipo y la duración de los partidos están en el reglamento y en el manual de competencia, disponibles en la sección de documentos. Este texto es un resumen de demostración y será reemplazado por el contenido oficial.`,
  ],
};

const SPORTS = new Map(INSTRUCTIVE_SPORTS.map((sport) => [sport.slug, sport]));

/**
 * Relleno de la demo: ningún deporte queda sin descripción. Se retira cuando el
 * Ministerio redacte los textos reales (igual que `dummyPhotosFor`).
 */
export const withDummySportDescription = (slug: string, base: EntityEditorial | null): EntityEditorial | null => {
  const sport = SPORTS.get(slug);
  if (!sport || base?.longDescription) return base;

  const kind = sport.isTeam ? "team" : "individual";
  const seed = hash(slug);
  const opener = textOf(base?.description) ?? OPENER[kind][seed % OPENER[kind].length](sport.name);
  const summary = `${opener} ${CONTINUATION[kind]}`;
  const body = BODY[kind](sport.name);
  // De 2 a 4 párrafos intermedios según la clave: hay modales más largos que otros.
  const middle = body.slice(0, -1).slice(0, 2 + (seed % 3));

  return {
    ...base,
    description: plain(summary),
    // El modal abre con el mismo resumen: es la continuación de lo leído, no otro texto.
    longDescription: plain(summary, ...middle, ...body.slice(-1)),
  };
};
