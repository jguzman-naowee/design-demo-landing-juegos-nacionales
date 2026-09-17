/**
 * Enlace a la ubicación de un lugar en Google Maps.
 *
 * Se usa el esquema documentado de URL (`/maps/search/?api=1&query=`) y no una
 * dirección copiada del navegador: las de la barra llevan coordenadas de la vista
 * y parámetros de sesión, y dejan de funcionar cuando Maps cambia por dentro.
 *
 * Sin mapa propio en el sitio, esta es la salida útil: el mapa del sistema en
 * móvil y Google Maps en escritorio. Si algún día hay una página de sedes con
 * mapa embebido, este es el único punto que hay que cambiar.
 */
export const mapLink = (query: string): string =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
