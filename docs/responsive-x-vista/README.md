# Auditoría responsive por vista

Auditoría del 27-nov-2026 sobre `main` con cambios sin commitear, servidor local `:3000`.
Un archivo por vista: qué está roto, qué adaptar, qué variantes faltan y **qué no tocar**.

## Cómo se midió

- Render real con Playwright (Chromium) de 31 rutas en 8 anchos: **320, 360, 390, 768, 1024, 1280, 1440, 1920**.
- Por cada render: desborde horizontal del documento, elementos que se salen, contenedores con
  scroll propio, objetivos táctiles < 44 px, texto < 12 px, elementos fijos/pegados, imágenes.
- Revisión visual de capturas de página completa: las 26 vistas a 390; las de datos también a
  320, 768 y 1024; home a 1440 y 1920.
- Estados abiertos revisados: menú móvil (390, 768, apaisado), hoja de filtros del calendario,
  fila desplegada del medallero, texto al 125 % (barra de accesibilidad), apaisado 844×390.
- Lectura del código donde hubo desborde, para anotar la causa y no solo el síntoma.

### Lo que NO se auditó

- Lightbox de galería y lista desplegada de `SelectField`: el script no logró abrirlos.
- Locale `en`, alto contraste activado, y navegadores distintos de Chromium (Safari iOS en
  particular: `dvh`, barras del navegador y `position: sticky` se comportan distinto).
- 1280 y 1440 solo se revisaron por métricas en la mayoría de vistas, no a ojo.

### Cuidado con dos métricas

- **Objetivo táctil:** se midió la caja del elemento. Muchos enlaces amplían su zona con
  `after:absolute after:-inset-y-3.5`; esos **no** son hallazgos y ya se descartaron. Los que
  quedan listados no tienen esa ampliación.
- **Texto truncado:** los `sr-only` salen como "truncados" en la medición; se descartaron.

## Prioridades

| Nivel | Significa |
|---|---|
| **P0** | Roto: desborde de página, contenido tapado o inalcanzable. |
| **P1** | Mala adaptación: se puede usar pero cuesta, o se pierde información. |
| **P2** | Mejora o variante que falta. |

## Resumen: lo roto (P0)

| # | Qué | Dónde | Archivo |
|---|---|---|---|
| 1 | La barra de accesibilidad arranca **abierta** en móvil y tapa título, bajada, filtros y contenido en todas las vistas | Todas, ≤ 1024 | [00-transversal](00-transversal.md#1-barra-de-accesibilidad) |
| 2 | La página se ensancha a ~977 px (scroll horizontal de todo el sitio) | `/deportes`, `/reglamento` a 320–768 | [deportes](deportes.md) |
| 3 | La tabla de deportes esconde documentos y programación fuera de pantalla, sin pista de que hay más | `/deportes` a ≤ 1024 | [deportes](deportes.md) |
| 4 | La página desborda 6 px y los títulos/selects quedan cortados a la derecha | `/delegaciones/[slug]` a ≤ 390 | [delegacion-detalle](delegacion-detalle.md) |
| 5 | Podio del medallero: nombres y medallas se pisan | `/medallero` a 320–390 y con texto al 125 % | [medallero](medallero.md) |
| 6 | Pestañas de álbum se salen de la pantalla | `/galeria` a 320 | [galeria](galeria.md) |
| 7 | Tarjetas de escenario más anchas que la columna | `/sedes/[slug]` a 320 | [sede-detalle](sede-detalle.md) |
| 8 | `/bloqueo` muestra header, footer y barra aunque su propio comentario dice que no debe | `/bloqueo` | [sistema](sistema.md) |

## Orden de ataque sugerido

1. **[00-transversal](00-transversal.md)** primero: la barra de accesibilidad, el patrón de tabla
   con scroll y la grilla sin `minmax(0,1fr)` arreglan de una vez la mitad de los P0 y P1.
2. Vistas de datos, que es donde el móvil sufre: [deportes](deportes.md),
   [delegacion-detalle](delegacion-detalle.md), [medallero](medallero.md),
   [deportistas](deportistas.md), [deporte-detalle](deporte-detalle.md), [cronograma](cronograma.md).
3. [home](home.md): los banners con texto dentro de la imagen.
4. El resto son P1/P2 puntuales.

## Índice

| Vista | Ruta | Peor nivel |
|---|---|---|
| [Transversal: header, barra, footer, tablas, filtros](00-transversal.md) | todas | P0 |
| [Home](home.md) | `/` | P1 |
| [Calendario y resultados](calendario-resultados.md) | `/calendario-resultados` | P1 |
| [Medallero](medallero.md) | `/medallero` | P0 |
| [Deportes y manuales](deportes.md) | `/deportes`, `/reglamento` | P0 |
| [Ficha de deporte](deporte-detalle.md) | `/deportes/[slug]` | P1 |
| [Deportistas](deportistas.md) | `/deportistas` | P1 |
| [Ficha de deportista](deportista-detalle.md) | `/deportistas/[id]` | P2 |
| [Delegaciones](delegaciones.md) | `/delegaciones` | P2 |
| [Ficha de delegación](delegacion-detalle.md) | `/delegaciones/[slug]` | P0 |
| [Sedes](sedes.md) | `/sedes` | P1 |
| [Ficha de sede](sede-detalle.md) | `/sedes/[slug]` | P0 |
| [Ficha de escenario](escenario-detalle.md) | `/escenarios/[id]` | P1 |
| [Cronograma](cronograma.md) | `/cronograma` | P1 |
| [Historia](historia.md) | `/historia` | P2 |
| [Noticias](noticias.md) | `/noticias` | P1 |
| [Detalle de noticia](noticia-detalle.md) | `/noticias/[slug]` | P1 |
| [Voluntarios e inscripción](voluntarios.md) | `/voluntarios`, `/voluntarios/inscripcion` | P2 |
| [Soporte](soporte.md) | `/soporte` | P1 |
| [Galería](galeria.md) | `/galeria` | P0 |
| [Mascota](mascota.md) | `/mascota` | P2 |
| [Documentación](boletines.md) | `/boletines` | P2 |
| [Próximamente, 404 y bloqueo](sistema.md) | `[...slug]`, `not-found`, `/bloqueo` | P0 |
| [Resultados de prueba y partido](resultados.md) | `/resultados/...` | P1 |

## Lo que está bien en todo el sitio (no tocar)

- **24 de 31 rutas no desbordaban en ningún ancho antes de los arreglos; hoy las 31 pasan**, de 320 a 1920.
- Un solo `h1` por página. Encabezados con salto solo en `/noticias` (`h1`→`h3`, ver [noticias](noticias.md)).
- Ninguna imagen sin `alt`.
- El texto al 125 % no genera scroll horizontal en home, calendario, medallero ni deportistas.
- Menú móvil: bloquea el scroll del fondo, cabe en 390 y 768, y en apaisado hace scroll interno.
- `PageHero`: título, migas y bajada escalan bien de 320 a 1920.
- Footer: columnas apilan bien; los correos largos parten con `break-words`.
- Hoja de filtros del calendario (`ExplorerFilters`): es el patrón de filtros móvil a copiar.
