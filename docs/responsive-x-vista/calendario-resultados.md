# Calendario y resultados · `/calendario-resultados`

`src/modules/schedule/components/explorer/` — `CalendarExplorer`, `ExplorerFilters`,
`ExplorerGrid`, `ExplorerDetail`. Tira de días: `shared/components/competition/DayStrip.tsx`.

Sin desborde en ningún ancho. Es la vista de datos mejor adaptada del sitio.

## Problemas

### P1 · Franjas pegadas en apaisado

Header (72–102 px) + tira de días pegada (92 px) + barra de accesibilidad. En 844×390 quedan
~225 px de contenido. Ver [transversal §1 y §2](00-transversal.md). Además: en apaisado bajo,
soltar el `sticky` de la tira de días (`max-height` en media query).

### P1 · Texto de 11 px en la tira de días

Día de la semana («vie»), contador de medallas («17») y «HOY» van a `text-2xs`. Son el dato
principal de navegación. Subir a 12 px. A 320 las seis fichas caben justas (≈ 47 px cada una):
verificar que 12 px no rompa; si rompe, mostrar 5 días.

### P1 · La cuadrícula por deporte no explica sus celdas

Cada tarjeta tiene seis celdas de color (gris, verde, amarillo, borde verde con punto). No hay
leyenda visible ni rótulo de día en la tarjeta: en móvil la tira de días queda arriba y, tras el
scroll, la relación celda → día depende de la franja pegada. Añadir leyenda corta bajo los
filtros («medallas», «en juego», «sin pruebas») o iniciales de día sobre las celdas.

### P2 · 48 tarjetas seguidas en móvil

La página mide ~8.000 px a 390. Evaluar agrupar por letra, paginar o un buscador de deporte
arriba (el filtro «Deporte» está dentro de la hoja).

### P2 · Tablet (768)

Usa el diseño móvil a ancho completo: tarjetas de 700 px de ancho con seis celdas estiradas.
Pasar a 2 columnas desde `md`.

## No tocar

- **Botón «Filtros» + hoja lateral** (`ExplorerFilters.tsx`, cambia en `lg`): ancho
  `min(22rem, 90vw)`, `h-dvh`, pie fijo con «Limpiar filtros» y «Ver resultados», cierre de 44 px.
  Es el patrón a reutilizar en el resto del sitio.
- Fila de 6 selects en `lg+` (`grid-cols-6`).
- Tira de días a 390 y 768: las seis fichas caben sin scroll, «HOY» resaltado.
- Tarjeta de deporte: pictograma, nombre, conteo y flecha en una fila; no trunca nombres largos
  («Canotaje Slalom y Kayak Cross» parte bien).

## ✅ Hecho (27-nov, datos B)

- Texto de la tira de días a 12 px; fichas enteras con `scroll-snap` y ancho calculado (a 320 caben 5 compactas), degradado corto en los bordes, flechas de 44 px desde `sm`.
- Leyenda corta («Con medalla · En juego · Con pruebas · Sin pruebas») sobre las tarjetas móviles; tarjetas a 2 columnas desde `md`.
- `ExplorerFilters` migrado a `FilterSheet`.
- Sin hacer: soltar el `sticky` de la tira en apaisado bajo y buscador de deporte arriba (P2).
