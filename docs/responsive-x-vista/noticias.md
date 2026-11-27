# Noticias · `/noticias`

✅ (27-nov): filtros en grilla (1 col <sm, 2 desde sm), tarjeta a sangre en <sm, título sin clamp <lg, h2 sr-only. Pendiente: buscador (SearchBox, fuera de alcance) y hoja de filtros (FilterSheet no existe).


`src/modules/news/` — `NewsListView`, `NewsFilters`, `NewsListCard`, `NewsFeature`.

Sin desborde en ningún ancho.

## Problemas

### P1 · Filtros apilados y tapados

Buscador + «Fecha» + «Autor» + «Categoría» en 4 filas (~220 px) a 390. La barra de
accesibilidad cubre el final del buscador y del campo de fecha. Con solo 2 noticias de demo,
los filtros ocupan más pantalla que el contenido.

**Plan:** buscador visible + botón «Filtros» con hoja (patrón de `/calendario-resultados`).
A `md`, una sola fila de 4.

### P1 · Títulos y extractos cortados

«Comunicado sobre la reglamentación de los XXIII Juegos Deportivos…» a 3 líneas y extracto a 3
líneas en móvil. Hay espacio: en una lista de una columna no hace falta truncar el título.

### P1 · Arte con texto dentro

La imagen «COMUNICADO OFICIAL» lleva texto en el arte. En la tarjeta se ve bien; en home se
recorta. Ver [home](home.md).

### P2 · Salto de encabezados

La secuencia es `h1` → `h3` → `h3` → `h2`: las tarjetas usan `h3` sin un `h2` que las agrupe.
Añadir un `h2` (puede ser `sr-only`) para el listado o bajar las tarjetas a `h2`.

### P2 · Tarjeta con doble marco

La tarjeta tiene fondo gris, margen interno y dentro la imagen con su propio radio: a 390 la
imagen pierde 32 px de ancho. En móvil, imagen a sangre de la tarjeta.

### P2 · Campo de búsqueda

`input` de 20 px de alto dentro de un contenedor de 44. Comprobar que tocar el contenedor
enfoque el campo.

## No tocar

- Tarjeta: imagen, fecha, título, extracto. Toda la tarjeta enlaza.
- Formato de fecha largo («Jueves, abril 16 de 2026»).
- Hero con bajada corta.
