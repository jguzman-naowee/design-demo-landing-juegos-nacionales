# Ficha de deporte · `/deportes/[slug]`

`src/modules/sports/` — `SportProfileView`, `SportPanels`. Comparte piezas con la ficha de
delegación: tira de días, tarjeta de sesión, «Ahora», filtros (`shared/components/competition`).

Auditadas: `/deportes/atletismo` (individual) y `/deportes/baloncesto-5x5` (conjunto).
Sin desborde en ningún ancho.

## Problemas

### P1 · Cinco selects apilados antes del calendario

«Todas las pruebas», «Todos», «Todas las rondas», «Todas las delegaciones», «Todos los
estados»: ~260 px en móvil. A 768 van a **media columna** con la otra mitad vacía.

- El segundo select dice solo «Todos»: sin rótulo no se sabe qué filtra (¿género?). Usar el
  formato del resto del sitio: «Género: Todos».
- Miden 40 px de alto.

**Plan:** hoja de filtros por debajo de `lg`; a `md`, grilla de 3 columnas; `h-11`.

### P1 · Tarjeta de sesión en móvil

- El nombre de la prueba va en una columna estrecha a la izquierda y parte en 2–3 líneas
  («Lanzamiento / de bala»), con el género flotando a su derecha a media altura.
- «Ver la prueba completa» mide 16 px de alto.
- La categoría («Juvenil», «Mayores») queda sola en una tercera fila.

**Plan:** en `< sm`, nombre a ancho completo en la primera fila; género y categoría juntos en
una fila de etiquetas debajo. Enlace con `min-h-11` o zona ampliada con `::after`.

### P1 · Tira de días recortada

A 390 se ven 3 días completos y dos medios, con la etiqueta de medallas cortada a los lados
(«as», «(»). A 1024, dentro de la columna, igual: 3 días. Mostrar un número entero de fichas
(`scroll-snap` + ancho calculado) y degradado en los bordes; flechas de 44 px.

### P1 · «Cómo se compite» a 768

El párrafo pasa por debajo de la barra de accesibilidad («distancia▮»). Se resuelve con
[transversal §1](00-transversal.md#1-barra-de-accesibilidad).

### P2 · Etiqueta de deporte de 11 px en la tarjeta de escenario

`text-2xs` en las etiquetas («Atletismo», «Baloncesto 3x3») y en el botón «+9» (33 × 28 px).
Subir a 12 px y el botón a 44.

### P2 · Carrusel de galería

Mismas flechas de 32 px y puntos de 24 × 8 que en home. Ver [home](home.md).

### P2 · Tablet (768)

Una sola columna: «Ahora», «Medallero del deporte» y «Sistema y reglas» quedan debajo del
calendario. A `md` caben dos columnas (calendario 60 % / lateral 40 %).

## No tocar

- **Cabecera de datos** (fechas, modalidades, sedes, delegaciones): 2 × 2 en móvil, fila en `lg`.
- **Tarjeta «Ahora»:** filas rótulo/valor y podio parcial con bandera; se lee bien a 320.
- **Medallero del deporte:** lista con medallas a la derecha.
- **Diseño de 2 columnas a 1024+** con lateral de 340 px.
- Tarjeta de escenario: vertical en móvil, horizontal (`sm:flex-row`) desde `sm`.
- Estados vacíos con el encabezado de sección conservado (regla 2 del `CLAUDE.md`).

## ✅ Hecho (27-nov, datos B)

- Tarjeta de sesión: en `< sm` la prueba va a ancho completo, género y categoría juntos como etiquetas, «Ver la prueba completa» con zona de 44 px, estado a 12 px.
- Filtros: «Género: Todos» rotulado, `h-11`; hoja `FilterSheet` en móvil, grilla de 3 en `md`, fila en `lg`.
- Tira de días con fichas enteras. A `md`, «Ahora» y «Medallero» en 2 columnas.
- Sin hacer: carrusel de galería (es de home).
