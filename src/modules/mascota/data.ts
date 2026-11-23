/**
 * Naki, la mascota oficial de los Juegos Córdoba–Sucre 2027.
 *
 * El contenido viene tal cual del cierre de «Historia de los juegos», donde vivía
 * como la última tarjeta de la página (HU-CO-10). Se mueve aquí, y no se copia:
 * repartirlo entre dos sitios obligaría a corregir lo mismo dos veces.
 *
 * Es contenido editorial, así que su destino es el CMS. Vive en el módulo —como
 * el de historia— hasta que el CMS gestione algo más que noticias y medios.
 */
export const MASCOTA = {
  title: "Naki, personaje oficial",
  name: "Naki",
  tagline: "La garza que representa al Caribe",
  paragraphs: [
    "El personaje oficial es Naki, una garza Agamí, especie asociada a los humedales y manglares de Córdoba y Sucre.",
    "Fue seleccionada entre 72 propuestas provenientes de 20 ciudades del país. Su creador es el diseñador monteriano Alfredo Rafael Cejín Oquendo.",
    "Naki nace de un territorio que se mueve entre ríos, ciénagas, manglares y mar: una especie que representa la riqueza natural de Córdoba y Sucre, convertida en símbolo de unos Juegos que buscan unir deporte, territorio y futuro.",
  ],
  values: ["Biodiversidad", "Sostenibilidad", "Unión", "Resiliencia"],
  /**
   * No se pintan: las dos cifras ya se leen dentro del segundo párrafo y
   * repetirlas en un bloque aparte las convierte en eco, no en dato. Se
   * conservan porque son del contenido original y el CMS las va a querer.
   */
  facts: [
    { value: "72", label: "propuestas recibidas" },
    { value: "20", label: "ciudades del país" },
  ],
} as const;
