# Deportes y manuales · `/deportes` y `/reglamento`

`src/modules/documents/` — `SportsHubView`, `SportsHubBody`, `ManualRow`, `SportLinks`,
`SportsFilters`. `/reglamento` pinta la misma vista (métricas idénticas): todo aplica a las dos.

**La vista más rota del sitio en móvil y tablet.**

## Problemas

### P0 · Toda la página hace scroll horizontal (320–768)

| Ancho | Ancho del documento |
|---|---|
| 320 | 976 |
| 390 | 977 |
| 768 | 988 |
| 1024+ | correcto |

**Causa medida:** 52 `span.sr-only` dentro de la tabla. `sr-only` es `position: absolute`; el
envoltorio `overflow-x-auto` (`SportsHubBody.tsx:62`) no es `relative`, así que esos spans se
posicionan contra la página y la ensanchan hasta el ancho de la tabla.

Efecto visible: la barra de accesibilidad y todo lo `fixed` se alinean contra un lienzo de
977 px, y el usuario puede arrastrar la página entera hacia un vacío a la derecha.

**✅ Arreglado (27-nov):** `relative` en el `div` de la línea 62. Re-medido: sin desborde de 320 a 1920. Queda la tabla ancha (siguiente P0). Ver
[transversal §3](00-transversal.md#3-tablas-dentro-de-un-contenedor-con-scroll).

### P0 · La tabla esconde lo que el usuario vino a buscar

**✅ Hecho (27-nov):** `ManualCard` (tarjetas) por debajo de `lg`; tabla desde `lg` con región etiquetada, sin `min-w-[1000px]` ni `whitespace-nowrap`; botones `min-h-11`.

`<table className="w-full min-w-[1000px]">` (`SportsHubBody.tsx:63`), primera columna `w-[36%]`.

- A 390 solo se ve la columna «Deporte». **Tipo, Documentos (el manual) y Programación quedan
  fuera de pantalla**, sin sombra, degradado ni texto que indique que hay más.
- La segunda línea de cada fila se corta: «Instructivo de competencia · 11 de ago▮»
  (`whitespace-nowrap` en `ManualRow.tsx:44`).
- A 768 se ve «Tipo» y media columna «Documentos»: el segundo botón sale cortado.
- A 1024 la columna «Programación» queda cortada («PROGRA▮», «Ver ca▮»).
- El contenedor no tiene `role="region"` ni `tabindex`: con teclado no se puede desplazar.

**Plan**

1. **Móvil y tablet (< `lg`): lista de tarjetas, no tabla.** Cada deporte: pictograma + nombre +
   tipo en una fila; debajo, los botones «Manual», «Modificaciones» y «Ver calendario» con
   `flex-wrap`. `SportLinks` ya tiene `flex flex-wrap gap-2` por defecto: `ManualRow` lo anula
   con `className="flex-nowrap"`.
2. **`lg` (1024–1279):** quitar `min-w-[1000px]` o bajarlo a lo que quepa; hoy la columna
   de 36 % sobra y la última se corta. Probar con `table-fixed` y anchos por columna.
3. Quitar `whitespace-nowrap` de la bajada del deporte o cortarla con `truncate` declarado.

### P1 · Filtros

**✅ Hecho (27-nov):** `FilterSheet` compartido por debajo de `lg` (buscador fuera de la hoja); fila única desde `lg`.

- Móvil: buscador + 2 selects + interruptor «Con programación en la final» + botón de limpiar,
  todo apilado: ~260 px antes del primer deporte.
- 1024: los rótulos se truncan («Tipo de deporte: To…», «Con programación …») y el botón de
  limpiar queda debajo de la barra de accesibilidad.
- El campo de búsqueda mide 20 px de alto como `input` (el contenedor sí es de 44): comprobar
  que todo el contenedor enfoque el campo al tocarlo.

**Plan:** hoja de filtros por debajo de `lg` (patrón de `/calendario-resultados`); a `lg`,
dar más ancho al interruptor o pasarlo a una segunda fila.

### P1 · Botones de documento de 40 px

**✅ Hecho (27-nov):** `SportLinks` a `min-h-11`.

`a.min-h-10` («Manual», «Modificaciones»). Subir a `min-h-11`.

### P2 · 48 filas sin paginar ni agrupar

7.300 px de alto a 390. Con la lista de tarjetas crecerá: considerar índice alfabético o
paginación.

## Variantes que faltan

- Tarjeta de deporte para móvil/tablet (hoy no existe: solo la fila de tabla).
- Estado de tabla compacta para 1024–1279.

## No tocar

- La tabla a **1280+**: columnas, pictogramas de 64 px y botones se leen bien.
- `TABLE_HEAD_CELL` (`components/UX-UI/table.ts`): es la referencia de cabecera del sitio.
- Hero con «Deportes y **manuales**» en dos pesos.
- `caption.sr-only` y `th scope="row"`: la semántica de la tabla es correcta; conservarla en
  la versión de escritorio.
- Textos `sr-only` de contexto («de Atletismo, se abre en una pestaña nueva»): no quitarlos
  para arreglar el desborde. El arreglo es `relative` en el contenedor.
