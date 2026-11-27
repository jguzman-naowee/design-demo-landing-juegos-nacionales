# Transversal: lo que se repite en todas las vistas

Arreglar esto primero. Cada punto afecta a varias vistas y se resuelve en un solo sitio.

## 1. Barra de accesibilidad

`src/components/layout/AccessibilityBar.tsx`

### P0 · Arranca abierta y tapa contenido

**✅ Arreglado (27-nov):** nace recogida por debajo de `lg` y en apaisado bajo (`max-height: 480px`); abierta desde `lg`.
La decisión la toma el script previo a la pintura (atributo `data-a11y-collapsed` en `<html>`), no React, así que no hay
parpadeo ni desajuste de hidratación. El clic en el chevron o la muesca se guarda en `a11y-preferences` solo con sitio
de sobra (`lg+`); abrir en móvil no se guarda y puntero/foco abren sin guardar. **No hecho:** reservar el carril en
`lg+` (un `padding-right` global movería todas las vistas y deja una franja blanca bajo el header; se recoge y queda guardado).

- `useState(false)` en la línea 212: `collapsed` empieza en `false` en cualquier ancho.
- Mide 56 × 216 px, fija a media altura, pegada a la derecha con 20 px de margen.
- En 390 ocupa el 26 % del alto y el 19 % del ancho. Tapa, según la vista:
  - bajada del hero (`/cronograma`, `/sedes`, `/historia`, `/noticias`, `/voluntarios`),
  - el título (`/medallero` «Medallería 2027», `/galeria`, `/soporte`, 404),
  - el banner principal de home («INSCRÍBE AQUÍ» queda cortado),
  - buscadores y selects (`/deportistas`, `/noticias`, `/deportes`),
  - la tercera medalla del podio y la pestaña «Consultar solicitud» de soporte.
- En 768 y 1024 sigue tapando: botón de limpiar filtros en `/deportes`, la tarjeta
  «Temperatura media» en `/sedes/[slug]`, la cuenta regresiva en `/cronograma`.
- En apaisado (844×390) ocupa el 55 % del alto.
- El estado recogido **no se guarda**: al navegar vuelve a abrirse.

**Plan**

1. Arrancar recogida por debajo de `lg` (queda la muesca). Abierta solo en `lg+`.
2. Guardar `collapsed` junto a la preferencia que ya vive en `localStorage`.
3. En `lg+`, reservar el carril: que el contenido no pase por debajo (hoy a 1024 sí pasa).
4. En apaisado bajo (`max-height: 480px`), variante horizontal o recogida forzada.

### P1 · La muesca recogida mide 18 px de ancho

**✅ Arreglado (27-nov):** 28 px de ancho por 64 de alto (`--spacing-a11y-notch`); la zona táctil sigue ampliada con `::after`.

`--spacing-a11y-notch: 18px` en `globals.css`. El alto (64) cumple, el ancho no llega a 24.
Si pasa a ser el estado por defecto en móvil, subirla a 28–32 px o ampliar la zona con `::after`.

### No tocar

- Medidas en `px` y no en `rem` (comentario en `globals.css`): la barra escala el texto y no
  debe crecer con lo que agranda. Está bien resuelto.
- `inert` en el panel oculto y el `role="status"` para anunciar cambios.

## 2. Header

`src/components/layout/Header.tsx`, `MobileNav.tsx`, `NavMenu.tsx`

### P1 · Ocupa demasiado alto en móvil y apaisado

**✅ Arreglado (27-nov):** `--spacing-header-main` y `--spacing-header` bajan a 72 / 136 px por debajo de `md`
(`globals.css`, `@layer base`); verificado en `/calendario-resultados` a 390: cabecera pegada (72) y tira de filtros a 72, sin hueco.
Nota: el `Header.tsx` actual sí compacta la fila a 72 px con el scroll (DC-034); el comentario del 10-ago ya estaba obsoleto y se reescribió.

- `--spacing-header-main` es 102 px en todos los anchos. Con scroll queda pegada esa franja:
  12 % del alto en 390×844, **26 % en apaisado** (844×390).
- En `/calendario-resultados` se suma la tira de días pegada (92 px): en apaisado quedan
  ~225 px de contenido útil.
- La decisión del 10-ago-2026 de no encoger con el scroll está anotada en `globals.css`.
  No revertirla sin hablarlo; lo que se propone es **un alto menor en móvil**, no encoger al
  hacer scroll. Ya existe el gancho `html[data-header-compact]` con 72 px.

**Plan:** `--spacing-header-main` de ~72 px por debajo de `md`. Verificar que `scroll-padding-top`
y `top-header` de los elementos pegados siguen el token (lo consumen, así que debería bastar).

### P2 · Enlace GOV.CO de 32 px de alto

**✅ Arreglado (27-nov):** `min-h-11` en el enlace.

`a` del logo en la franja azul: 104 × 32. Darle `min-h-11` o padding vertical.

### P2 · Salto de menú en `lg` (1024)

A 1024 el menú de escritorio cabe pero justo. Entre 1024 y ~1100 conviene verificar a ojo con
el locale `en`, que tiene rótulos de otro largo. No se probó.

### No tocar

- Menú móvil: bloquea el scroll del `body`, panel con `max-h-[calc(100dvh-var(--spacing-header))]`
  y scroll interno. Probado a 390, 768 y apaisado.
- Botón hamburguesa de 48 px.
- `sticky top-[calc(var(--spacing-header-gov)*-1)]`: la franja GOV.CO se va con el scroll y solo
  queda la fila principal. Buen patrón.

## 3. Tablas dentro de un contenedor con scroll

Hay 12 `overflow-x-auto` en el repo. Dos problemas comunes.

### P0 · Los `sr-only` se escapan del contenedor

`sr-only` es `position: absolute`. Si el contenedor con `overflow-x-auto` no es `relative`, el
elemento absoluto se posiciona contra la página y **ensancha el documento entero**. Es la causa
medida del scroll horizontal de `/deportes` (52 `span.sr-only` hasta x=976).

**✅ Hecho en `SportsHubBody.tsx` y `StandingsTable.tsx`.** Pendiente en los otros 10.

**Plan:** `relative` en todo envoltorio `overflow-x-auto` que contenga tablas con `sr-only`.
Revisar los 12: `SportsHubBody.tsx:62`, `ProgramSection.tsx:44`, `StandingsTable.tsx:31`,
`DelegationAthletes.tsx:157`, `SedeProfileView.tsx:254`, `ScheduleTimeline.tsx:575`,
`InscriptionCalendar.tsx:135`, `ScheduleMonth.tsx:356`, `TimelineRail.tsx:121` y `:160`,
`DayStrip.tsx:142`, `Carousel.tsx:143`.

### P1 · Scroll horizontal sin pista ni acceso por teclado

- Solo `ScheduleTimeline` y `ProgramSection` tienen `role="region"`, `tabindex="0"` y
  `aria-label`. Los demás no reciben foco: quien navega con teclado no puede desplazarlos.
- Ninguno muestra que hay más contenido a la derecha (degradado, sombra o texto).

**Plan:** un componente `ScrollArea` en `components/UX-UI` con región etiquetada, foco, `relative`
y sombra de borde cuando `scrollWidth > clientWidth`. Migrar los 12 usos.

### P1 · Una tabla ancha no es la adaptación móvil

Ver [deportes](deportes.md) y [cronograma](cronograma.md): en móvil la tabla debe pasar a lista
de tarjetas, no a una tabla de 1000 px con scroll.

## 4. Grillas que desbordan en móvil

### P0 · `grid` sin columnas explícitas en la base

Una grilla con solo `lg:grid-cols-[...]` usa en móvil una pista implícita `auto`, que crece hasta
el contenido mínimo del hijo más ancho. Causa medida en `/delegaciones/[slug]`
(`DelegationProfileView.tsx:202`) y probable en `/sedes/[slug]` a 320.

**✅ Hecho en delegación, sede y `StagesPager`.**

**Plan:** `grid-cols-1` en la base (en Tailwind es `repeat(1, minmax(0, 1fr))`). Buscar
`grid gap-` sin `grid-cols-` base en todo `src/modules`.

## 5. Filtros

Tres patrones distintos para lo mismo:

| Patrón | Dónde | En móvil |
|---|---|---|
| Botón «Filtros» + hoja lateral | `/calendario-resultados` | Bien |
| Selects apilados a ancho completo | `/deportistas`, `/noticias`, `/deportes`, fichas | 4–5 selects empujan el contenido 300 px abajo |
| Selects a media columna | fichas a 768 | Media pantalla vacía a la derecha |

**✅ Hecho (27-nov) en `/deportes` y `/deportistas`:** `src/shared/components/FilterSheet.tsx` (reusa los textos `explorer.*`). `ExplorerFilters` aún no migra. `SelectField` y `SearchBox` ahora pintan su lista dentro del `<dialog>` si están en uno (fuera quedaba tapada). Tira de días: ficha con ícono + cifra, sin la palabra «medallas» (`DayStrip.tsx`).

**Plan (P1):** extraer la hoja de `ExplorerFilters.tsx` a un componente compartido y usarla por
debajo de `lg` en todas las vistas con 3 o más filtros. A 768, grilla de 2–3 columnas.

### P1 · Selects de 40 px de alto

**✅ Hecho (27-nov):** `SelectField` `compact` a `h-11` (`sm` no se tocó: lo usa Noticias).

`SelectField` en las fichas mide 350 × 40. El resto del sitio usa 44. Subir a `h-11`.

## 6. Tipografía

**✅ (27-nov):** `--text-2xs` a 12 px (`globals.css`) y tooltip de banderas de la portada a `text-xs`.
Quedan los `text-[10px]`/`text-[Npx]` de otras vistas.

- 40 usos de `text-2xs` (11 px) o `text-[10px]`: insignias de estado («EN JUEGO»), cabeceras de
  dato, tira de días. **P2:** piso de 12 px para todo lo que sea información, no decoración.
  El `text-[10px]` de «QUEDAN» en `/cronograma` es el más chico del sitio.
- 39 `text-[Npx]` arbitrarios y 25 `rounded-[Npx]`: van contra «tokens en `globals.css`» del
  `CLAUDE.md`. **P2:** llevarlos a `@theme`.
- Dos colores hex en clases (`bg-[#435dcb]` en la insignia «Sede principal»): ya existe
  `dark-blue-500` con ese valor; la ficha de escenario sí usa el token.
- **P1 · Líneas demasiado largas en escritorio:** párrafos de 936–1176 px a 16 px
  (~150 caracteres por línea) en `/noticias/[slug]`, `/soporte`, `/voluntarios/inscripcion`,
  `/historia`. Tope de `max-w-prose` (~65–75 caracteres) para texto corrido.

## 7. Breakpoints

- Uso: `md:` 298, `lg:` 139, `sm:` 108, `xl:` 17, `2xl:` 0, consultas de contenedor 0.
- **Hueco en tablet:** casi todo salta de una columna a la versión de escritorio en `lg`. Entre
  768 y 1023 las fichas quedan a una columna con bloques a media anchura y aire muerto.
- **P2:** las tarjetas que viven en columnas de ancho variable (sesión, escenario, deportista)
  se beneficiarían de `@container` en vez de breakpoints de viewport.

## 8. Footer

### No tocar

- Apilado en móvil, correos con `break-words`, redes en grilla de 2.
- Íconos de redes de 44 px.

### P2

**✅ (27-nov):** correos con `py-2.5` (44 px). **No hecho:** acordeón `<details>` en móvil; no se puede abrir/cerrar por
breakpoint sin duplicar el marcado; el pie sigue largo: pendiente de decidir con diseño.

- Los enlaces de correo miden 24 px de alto (310 × 24) y van uno tras otro con poco aire.
  Subir a `min-h-11` o separar más.
- El footer mide ~2.200 px en 390: es más largo que varias páginas enteras (404, próximamente).
  Evaluar acordeón para los bloques de sede y horarios en móvil.

## Verificación

Tras cada cambio transversal, repetir el barrido en 320, 390, 768, 1024 y 1440 y confirmar:
`document.documentElement.scrollWidth === innerWidth` en las 28 rutas.
