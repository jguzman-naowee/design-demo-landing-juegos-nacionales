# Ficha de delegación · `/delegaciones/[slug]`

`src/modules/delegaciones/` — `DelegationProfileView`, `DelegationAthletes`,
`DelegationCompliance`. Auditada con `/delegaciones/antioquia`.

Es la página más larga del sitio (10.500 px a 390) y la segunda más rota en móvil.

## Problemas

### P0 · Desborde de 6 px en móvil (320–390)

Ancho del documento: 397 (a 320), 396 (a 360 y 390). El contenido mide 376 px en una columna
de 350: títulos de sección («Reconocimiento deportivo de las ligas▮»), selects y tarjetas
quedan cortados contra el borde derecho.

**Causa:** `DelegationProfileView.tsx:202`

```tsx
<div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
```

Por debajo de `lg` no hay `grid-cols-*`: la pista implícita es `auto` y crece al contenido
mínimo del hijo más ancho. Los hijos directos usan `contents` y solo el primero lleva `min-w-0`.

**✅ Arreglado (27-nov):** `grid-cols-1` en la base. Re-medido: sin desborde de 320 a 1920.
Confirmar después qué hijo empujaba (sospecha: tira de días o tabla de deportistas).

### P1 · El calendario lista todas las sesiones sin tope

138 sesiones de la delegación en tarjetas de ~165 px: ocupan más de 5.000 px seguidos. El
resto de secciones (Ahora, Medallas, Deportistas, Cumplimiento, Galería) queda muy abajo.

**Plan:** mostrar las primeras 5–8 sesiones del día y un «Ver las N restantes»; o que el
calendario tenga alto máximo con scroll propio solo en `lg+` y paginación en móvil.

### P1 · Tabla de deportistas de 3 columnas apretada

A 390: nombre en 3 líneas («Adriana / Salcedo / Moreno»), deporte en 2, medallas a la derecha.
Tiene scroll horizontal propio (336 → 1.243 px) sin pista ni foco de teclado
(`DelegationAthletes.tsx:157`).

**Plan:** lista de 2 líneas como la de `/deportistas` en móvil (nombre / deporte · medallas).

### P1 · Tarjeta de sesión

Mismo problema que en la [ficha de deporte](deporte-detalle.md): nombre en columna estrecha
partido en 3 líneas («Ciclismo de / Ruta · / Contrarreloj»), género flotando al lado.

### P1 · Filtros sin rótulo

Tres selects: «Todos los deportes», «Todos», «Todos los estados». El segundo no dice qué
filtra. Miden 40 px de alto. A 768 ocupan media columna con la otra mitad vacía.

### P1 · Orden de secciones en móvil

Se usa `order-*` para reordenar (calendario 1, Ahora 2, Medallas 3, Deportistas 4…). El orden
visual deja de coincidir con el del DOM: el foco de teclado y el lector de pantalla recorren
otro orden. Preferir un solo orden de DOM que sirva a los dos anchos, o duplicar con cuidado.

### P2 · 135 objetivos táctiles por debajo de 44 px

La mayoría son enlaces con zona ampliada (correctos). Los que no: selects de 40 px,
«Ver la prueba completa» de 16 px de alto, botones verdes de desplegar sesión (~32 px).

### P2 · Insignias «EN JUEGO» a 11 px

12 insignias de estado a `text-2xs`. El estado es información: 12 px.

### P2 · Tablet (768)

Una columna: los datos (medallas, deportes, deportistas, sesiones) van a 2 × 2 a ancho
completo, bien; pero «Ahora» y «Medallas» caen al final de 5.000 px de calendario.
Adelantar a 2 columnas desde `md`.

## Variantes que faltan

- Calendario colapsado con «ver más».
- Lista de deportistas en formato móvil.

## No tocar

- **Hero** con posición en el medallero («1.º en el medallero»): baja debajo de la bajada en
  móvil, va a la derecha en `md+`.
- **Bloque «Sobre la delegación»** con bandera y dos botones de 44 px.
- **Cuadro de datos 2 × 2.**
- **«Deportes en que compite»:** lista con pictograma y conteo, «Ver los 36 deportes» como
  `details`.
- **Reconocimiento deportivo y cartas de intención:** alerta + tarjetas con estado; apilan bien.
- **Galería de la delegación** a 2 columnas.
- **Diseño a 1024+:** dos columnas con lateral de 340 px, filtros en fila de 3.

## ✅ Hecho (27-nov, datos B)

- Calendario con tope en `< lg`: 6 sesiones y «Ver las N restantes».
- Deportistas: lista de 2 líneas en `< sm`; la tabla queda con región etiquetada y sombra.
- Filtros rotulados y en hoja; «Ahora» y «Medallas» en 2 columnas desde `md`; insignias a 12 px.
- Sin hacer: unificar el orden del DOM con el visual (el `order-*` sigue; exige reescribir las dos columnas).
