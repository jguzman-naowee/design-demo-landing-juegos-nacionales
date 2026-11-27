# Documentación · `/boletines`

✅ (27-nov): fecha en línea secundaria, filas de 44px mínimo, aire entre hero y lista reducido. Pendiente: bajada del hero (PageHero, compartido) y título que repite la fecha (dato del CMS).


`src/modules/documents/` — `DocumentsView`, `DocumentsBrowser`, `DocumentsFilters`, `DocumentRow`.

Sin desborde en ningún ancho.

## Problemas

### P2 · Fila de documento en móvil

Ícono (32 px) + título + «Ver» a la derecha. El título va en una columna de ~210 px y
«Resolución 001258 del 24 de diciembre de 2024 — Carta Fundamental – 24 de diciembre de 2024»
ocupa 4 líneas, con la fecha repetida en el propio título.

**Plan:** separar título y fecha (fecha en línea secundaria gris), y bajar «Ver» debajo del
título en `< sm` o hacer que toda la fila sea el enlace.

### P2 · Enlace «Ver»

Ícono + «Ver» de ~50 px de ancho. Comprobar que la zona táctil llegue a 44 px de alto.

### P2 · Aire entre hero y lista

~110 px vacíos entre el hero y el primer documento a 390 (espacio de filtros que no se pintan
o margen de sección). Reducir.

### P2 · Bajada del hero tapada y ancha

Tapada por la barra a 390 (transversal §1); 1.024 px de ancho a 1440.

### P2 · Solo dos documentos

Con el contenido actual la página es casi todo footer (2.700 px, de los que ~2.200 son footer).
No es un problema de responsive, pero se nota más en móvil.

## No tocar

- Lista con separadores, sin tabla: ya es el formato correcto para móvil.
- Ícono de archivo en naranja (`accent-orange`).
- Hero.
