# Cronograma · `/cronograma`

`src/modules/schedule/` — `ScheduleView`, `ScheduleStatusCards`, `ScheduleTimeline`,
`ScheduleMonth`, `ScheduleAgenda`, `ProgramSection`, `LegendDisclosure`, `InscriptionCalendar`.

Sin desborde del documento en ningún ancho. Página de ~10.000 px a 390.

## Problemas

### P1 · La línea de tiempo no es usable en móvil

`ScheduleTimeline.tsx:575`: contenedor de 348 px con 1.764 px de contenido.

- La columna pegada «Fase o actividad» mide 176 px: **queda la mitad del ancho** para la línea.
  A 390 se ven 3 meses de 24; a 320, 2 meses.
- La barra activa muestra «Cierra el▮» cortado.
- Nombres truncados con puntos suspensivos: «Intención de partici…», «Paranacionales · Progra…».
- `no-scrollbar` oculta la barra: nada indica que se desplaza (sí tiene `role="region"`,
  `tabindex` y `aria-label`, eso está bien).

**Plan**

1. **Por debajo de `md`, abrir en la vista «Mes» o en lista de agenda**, no en línea de tiempo.
   La sección «Próximas fechas» ya es la versión móvil natural de este contenido: subirla.
2. Si se conserva la línea: columna pegada de ~112 px con nombre en 2 líneas, y arrancar el
   scroll posicionado en el mes actual.
3. Quitar `no-scrollbar` o añadir sombra en el borde derecho.

### P1 · «Programa deportivo»: tabla de 965 px en 348

`ProgramSection.tsx:44`. A 390 se ven «Deporte» y «Modalidades»; la tercera columna asoma una
letra («D▮»). Filas de 70–100 px por el pictograma y el nombre en 2–3 líneas: 48 filas son
~4.500 px.

**Plan:** en móvil, lista compacta (pictograma + nombre + modalidades en línea secundaria) y
el resto de columnas dentro de un desplegable por fila.

### P1 · «Próximas fechas»: columna central estrecha

Fecha (60 px) + texto + píldora «en 120 días» (80 px) en una fila: al texto le quedan ~120 px y
«Recordatorio: faltan 3 días para el cierre de Inscripción numérica» ocupa 5 líneas.
Bajar la píldora debajo del título en `< sm`.

### P1 · Texto de 10 y 11 px

`text-[10px]` en «QUEDAN» / «FALTAN» (lo más chico del sitio), `text-2xs` en «DÍAS», «MAR 27» y
la cabecera pegada. Son fechas y plazos: 12 px mínimo.

### P1 · Controles pequeños

- Pestañas «Línea de tiempo» / «Mes»: 42 px de alto.
- Select «Todo»: 90 × 40.
- Enlaces de fecha en las tarjetas de estado: 16 px de alto.
- Barras de fase en la línea: 36 px de alto.

### P1 · Bajada del hero tapada

Párrafo de 5 líneas a 390, con el final de cada línea bajo la barra de accesibilidad
(«cierre de▮», «y VII▮»). Se resuelve con transversal §1; además recortar el texto en móvil.

### P2 · Tres grupos de controles en tres filas

«Línea de tiempo | Mes», «Todo el ciclo | Los Juegos» y «Todo ▾» apilan en tres filas a 390.
A 768 quedan bien en una. En móvil, juntar los dos segmentados en una fila con scroll.

## Variantes que faltan

- Vista de agenda/lista como predeterminada en móvil.
- Fila de programa deportivo en formato tarjeta.

## No tocar

- **Tarjetas de estado** («En curso», «Lo que sigue después», «Los Juegos») con cuenta
  regresiva: apilan en móvil, 3 columnas a 1024.
- **Línea de tiempo a 1024+:** columna pegada de 256 px, meses legibles, barra activa con texto.
- Región con foco y etiqueta en los dos contenedores con scroll: es el patrón a copiar.
- «Leyenda» como desplegable.
- Tarjetas «Inauguración / Clausura: Por confirmar».

## ✅ Hecho (27-nov, datos B)

- Por debajo de `md` abre en «Mes» (con «Próximas fechas» debajo); `?vista=linea` fuerza la línea de tiempo. La grilla del mes cabe en 390 (celdas con puntos, sin rótulos).
- Línea de tiempo: columna pegada de 7 rem en móvil (nombre en 2 líneas), arranca centrada en hoy, sombra de borde (`ScrollRegion`), barras de fase y filtro de 44 px.
- `ProgramSection`: lista compacta en móvil con el resto de columnas en un desplegable; la tabla queda desde `md` con región etiquetada.
- «Próximas fechas»: píldora bajo el título en `< sm`. Textos de 10–11 px a 12 px.
- Sin hacer: juntar los dos segmentados en una fila (P2).
