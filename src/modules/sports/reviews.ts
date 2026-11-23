/**
 * Reseñas breves por deporte. PROVISIONAL (D3): textos de demo y genéricos de
 * cada disciplina; las definitivas las redacta el Ministerio. Un deporte sin
 * entrada no muestra bloque.
 */
export const SPORT_REVIEWS: Record<string, string> = {
  atletismo:
    "Reúne carreras, saltos y lanzamientos que se miden en tiempo, distancia o altura. Se compite en pista y en campo, por categorías de edad y rama.",
  "natacion-carreras":
    "Pruebas de velocidad y fondo en piscina, en los cuatro estilos: libre, espalda, pecho y mariposa, además de relevos y combinados.",
  "ciclismo-ruta":
    "Pruebas en carretera, en línea y contrarreloj. Gana quien cruza primero la meta o quien marca el mejor tiempo en la ruta.",
  "ciclismo-pista":
    "Se corre en velódromo, en pruebas de velocidad, persecución y puntos. Cada prueba se define por tiempo o por posición de llegada.",
  "baloncesto-5x5":
    "Dos equipos de cinco jugadores se enfrentan en cuatro tiempos. Gana el que anota más puntos al terminar el partido.",
  "baloncesto-3x3":
    "Versión corta del baloncesto: tres jugadores por equipo y una sola canasta. Se juega a un tiempo breve o hasta llegar a un puntaje.",
  futbol:
    "Dos equipos se enfrentan en dos tiempos. Tras una fase de grupos, los mejores avanzan a las eliminatorias hasta la final.",
  judo:
    "Deporte de combate por categorías de peso. Gana quien proyecta a su rival, lo inmoviliza o suma más ventaja en el tiempo reglamentario.",
  boxeo:
    "Combate por categorías de peso, en asaltos de tiempo fijo. Se define por puntos o por decisión del árbitro.",
  "voleibol-coliseo":
    "Dos equipos separados por una red buscan que el balón toque el piso rival. Se juega al mejor de cinco sets.",
};
