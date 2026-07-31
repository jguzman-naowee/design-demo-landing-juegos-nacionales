/**
 * Transición de vista compartida entre el listado y el detalle de una noticia.
 *
 * La imagen de la tarjeta y la foto de la nota llevan el mismo
 * `view-transition-name`, así que al navegar el navegador interpola una en la
 * otra en vez de cortar. Comunica que es la misma nota, no una pantalla nueva.
 *
 * Vive en un módulo aparte para que las dos pantallas no puedan desincronizarse
 * por un typo: el navegador empareja los elementos por este nombre y, si dos
 * elementos de la misma página lo comparten, descarta la animación entera — de
 * ahí que lleve el slug.
 *
 * El nombre debe ser un identificador CSS válido: los slugs del CMS pueden traer
 * caracteres que no lo son, así que se saneen aquí.
 */
export const postImageTransitionName = (slug: string) =>
  `post-image-${slug.replace(/[^a-zA-Z0-9-_]/g, "-")}`;
