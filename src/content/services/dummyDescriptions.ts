import type { EntityEditorial, RichText } from "@/content/types";
import { INSTRUCTIVE_SPORTS } from "../fixtures";

const hash = (key: string) => [...key].reduce((total, char) => (total * 31 + char.charCodeAt(0)) >>> 0, 7);

const plain = (...paragraphs: string[]): RichText => ({ format: "plain", paragraphs });

// Resumen de la ficha: ~200 caracteres, para que las 49 tarjetas midan parecido.
const SUMMARY = {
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

// Texto completo del modal: tres párrafos de ~900 caracteres en total.
const FULL = {
  individual: (n: string) => [
    `${n} forma parte del programa de los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales 2027. Las pruebas se organizan por rama (femenina y masculina) y por categoría de edad, de modo que cada deportista compite contra quienes tienen su misma condición y nivel.`,
    `La competencia suele arrancar con series o rondas clasificatorias. Los deportistas con mejores resultados avanzan a las siguientes instancias y, al final, se disputan las finales en las que se reparten las medallas de oro, plata y bronce. El orden y el horario de cada prueba se publican en el calendario oficial.`,
    `Cada delegación puede inscribir deportistas según lo que fija el reglamento del deporte. Las reglas completas, las modalidades y los cambios más recientes están en el manual de competencia, disponible en la sección de documentos. Este texto es un resumen de demostración y será reemplazado por el contenido oficial.`,
  ],
  team: (n: string) => [
    `${n} forma parte del programa de los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales 2027. Cada delegación inscribe equipos por rama (femenina y masculina) y por categoría, y todos se miden en los escenarios designados para el deporte.`,
    `El torneo comienza con una fase de grupos en la que cada equipo juega contra los demás de su grupo. Los mejor clasificados pasan a las eliminatorias, con partidos de cruce directo, hasta llegar a la final y al partido por el tercer puesto, donde se reparten las medallas.`,
    `Los criterios de desempate, el número de jugadores por equipo y la duración de los partidos están en el reglamento y en el manual de competencia, disponibles en la sección de documentos. Este texto es un resumen de demostración y será reemplazado por el contenido oficial.`,
  ],
};

const SPORTS = new Map(INSTRUCTIVE_SPORTS.map((sport) => [sport.slug, sport]));

/**
 * Relleno de la demo: toda ficha de deporte tiene resumen y texto completo.
 * Respeta el resumen del CMS si ya existe y solo completa lo que falta; se retira
 * cuando el Ministerio redacte los textos reales (igual que `dummyPhotosFor`).
 */
export const withDummySportDescription = (slug: string, base: EntityEditorial | null): EntityEditorial | null => {
  const sport = SPORTS.get(slug);
  if (!sport) return base;

  const kind = sport.isTeam ? "team" : "individual";
  const pool = SUMMARY[kind];
  const summary = plain(pool[hash(slug) % pool.length](sport.name));

  return {
    ...base,
    description: base?.description ?? summary,
    longDescription: base?.longDescription ?? plain(...FULL[kind](sport.name)),
  };
};
