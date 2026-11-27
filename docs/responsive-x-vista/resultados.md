# Resultados de prueba y de partido · `/resultados/[prueba]` y `/resultados/[prueba]/[partido]`

`src/modules/results/` — `EventView`, `MatchView`, `RoundHeader`, `RoundResults`;
tabla: `competition/components/StandingsTable.tsx`.

Auditadas con `/resultados/e12` (atletismo, individual), `/resultados/e18` (baloncesto 5x5,
torneo) y `/resultados/e18/s53` (partido). Sin desborde del documento en ningún ancho (320–1920).

## Problemas

### P1 · Tabla de posiciones: columnas fuera de pantalla sin pista

`StandingsTable.tsx:31`: `div.overflow-x-auto` de 350 px con 512 de contenido, **sin
`role="region"`, `tabindex` ni `aria-label`**. A 390 solo se ven `#`, Equipo, PJ, G y P; las columnas
**PF, PC y Dif** (`COLUMNS`, `min-w-[32rem]`) quedan a la derecha, sin sombra ni indicio. La
tabla no tiene columna de puntos; la diferencia es lo que desempata. Aparece en la vista de torneo y en la de
partido (la de partido repite la tabla del grupo).

**Plan:** columnas mínimas en móvil (`#`, Equipo, PJ, G, P, Dif) y PF/PC en `sm+`, o scroll con
región etiquetada y sombra de borde. Ver
[transversal §3](00-transversal.md#3-tablas-dentro-de-un-contenedor-con-scroll).

### P1 · Chips de ronda cortados por la barra de accesibilidad

Fila de chips «Final · Tercer puesto · Grupos · N…» y debajo «Grupos · Nov 14», «Grupos · Nov
13»… a 390: parten en 3–4 filas desordenadas y la barra tapa el último de la primera fila.
Dos niveles de filtro en la misma zona (ronda y ronda + fecha) sin rótulo.

**Plan:** una sola fila con scroll horizontal y `snap`, o selector para la ronda y chips solo
para la fecha. Zona táctil de 44 px (hoy ~40).

### P1 · Migas a 3 líneas en el hero

«Inicio › Deportes › Atletismo › Lanzamiento de bala» parte en 3 líneas a 390 y empuja el
título. Mostrar solo el padre («‹ Atletismo») en `< sm`.

### P1 · Enlaces de delegación de 16–20 px

Bajo cada nombre de la lista de resultados («Magdalena», «Guainía», …) y en la cabecera del
partido (`a.hover:underline`, 58–74 × 20): sin el `after:` de zona ampliada que usa el resto
del sitio (los de 16 px sí lo tienen). Añadirlo a los de `a.hover:underline`.

### P2 · Insignias de estado a 11 px

«EN JUEGO», «PROGRAMADA», «FINALIZADA» en `text-2xs`. 12 px.

### P2 · Tarjeta de sesión con foto de escenario

La foto del escenario con la etiqueta oscura encima («Coliseo Cubierto · Localidad de
Engativá · Bogotá D.C.») se repite en cada sesión: a 390 son 190 px de foto por sesión, y la
página de torneo mide 9.400 px. En móvil, miniatura a un lado o sin foto salvo la primera.

### P2 · Nóminas: 20 filas por equipo seguidas

En móvil la nómina de cada equipo se apila entera (~900 px por equipo). Acordeón por equipo
(cerrado salvo el primero) o pestañas «Putumayo | Magdalena».

### P2 · Marcador en tablet y escritorio

A 1024 el marcador («Putumayo 87–62 Magdalena») queda pequeño en una tarjeta de 1.100 px con
mucho aire. Escalar el marcador (`text-5xl`) desde `md`.

## No tocar

- **Marcador en móvil:** equipo – marcador – equipo con bandera y «FINALIZADA» centrados, y los
  cuartos en dos filas de dos. Legible a 320.
- **Tabla de marcas de atletismo** (`/resultados/e12`): puesto, deportista con delegación
  debajo, marca a la derecha. Sin desborde ni scroll interno.
- **Indicador de rondas** (Grupos —— Tercer puesto) en cada tarjeta.
- Nóminas: titulares/suplentes con número, nombre y posición; bien en móvil y a dos columnas
  desde `md`.
- Botón «Volver a la prueba» de 44 px.
- A 1024+: diseño de dos columnas para las nóminas y tarjeta de sesión horizontal.

## ✅ Hecho (27-nov, datos B)

- `StandingsTable`: región etiquetada con sombra; en móvil quedan #, equipo, PJ, G, P, Dif y PF/PC desde `sm`.
- Chips de ronda en una fila con scroll y snap; nóminas en acordeón por equipo en móvil (la primera abierta); marcador más grande desde `md`; enlaces de delegación con zona ampliada; foto de escenario más baja en móvil.
- Sin hacer: migas con solo el padre en `< sm` (es de `Breadcrumb.tsx`, transversal).
