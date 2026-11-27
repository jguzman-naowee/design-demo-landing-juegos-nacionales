# Ficha de sede · `/sedes/[slug]`

`src/modules/sedes/views/SedeProfileView.tsx`, `EscenarioCard`, `StagesPager`, `ExpandableTags`.
Auditada con `/sedes/monteria`.

## Problemas

### P0 · Desborde a 320

Ancho del documento: 350 px. Las tarjetas de «Otras sedes» miden 330 px en una columna de 280.

**Causa:** `ul.grid.list-none.gap-5.sm:grid-cols-2.lg:grid-cols-3` sin `grid-cols-*` base: pista
implícita `auto`, la tarjeta impone su ancho mínimo. Mismo patrón que la ficha de delegación.

**✅ Arreglado (27-nov):** `grid-cols-1` en `SedeProfileView.tsx:305` y `StagesPager.tsx:34`. Re-medido a 320: sin desborde.

### P1 · Tabla «Deportes de la sede»

`SedeProfileView.tsx:254`: `div.max-h-96.overflow-auto`.

- A 390 la tabla mide 480 px en 348: la columna «Sesiones» queda fuera, sin pista.
- `max-h-96` crea **scroll vertical dentro de la página**: en táctil el dedo queda atrapado en
  la tabla. A 768 la última fila se ve cortada por la mitad.
- Sin `role="region"` ni foco.

**Plan:** en móvil, lista de filas (deporte / escenario · sesiones) sin alto máximo. En
escritorio, quitar el `max-h` o mostrar «ver todos».

### P1 · Etiquetas de deporte en el hero

«Fútbol, Atletismo, Rugby, Béisbol…»: a 390 «Béisbol» queda cortada por la barra de
accesibilidad. Son 11 enlaces de 32 px de alto. Subir a 44 px o darles zona ampliada.

### P1 · Tarjeta «Datos de la sede» a 768

Tres datos en fila y el cuarto (coordenadas) solo debajo; «Temperatura media» queda bajo la
barra de accesibilidad. Usar 2 × 2 a `md` y 4 en fila a `lg`.

### P2 · Rótulos de 11 px

`dt.text-[11px]` («ALTURA», «PRESIÓN ATMOSFÉRICA») y la insignia «SEDE PRINCIPAL» (`text-2xs`).
12 px.

### P2 · Color fijo en la insignia

`bg-[#435dcb]` en «Sede principal». La ficha de escenario usa `bg-dark-blue-500` para lo mismo.
Unificar con el token.

### P2 · Botones de pictograma de 36 px

Igual que en [sedes](sedes.md).

### P2 · Bloque «Ubicación»

Tarjeta verde de 160 px con solo «Cómo llegar · Montería». Si no va a llevar mapa, reducirla
a un botón.

## No tocar

- **Hero** con insignia, bandera, departamento y conteo de escenarios.
- **Datos de la sede en móvil:** lista vertical con ícono, rótulo y valor grande.
- Títulos en dos pesos («**Datos** de la sede»).
- **Tarjetas de escenario:** foto, nombre, dirección, pictogramas. 1 columna en móvil, 2 a 768.
- Estados vacíos («Aún no hay competencias programadas en esta sede») con su encabezado.
- Cabecera pegada de la tabla en escritorio.

## ✅ Hecho (27-nov, datos B)

- «Deportes de la sede»: lista sin alto máximo en móvil; tabla con región etiquetada solo desde `md`. Tabla de medallas con región etiquetada.
- Datos de la sede: 2 × 2 en `md`, fila en `lg`. `bg-[#435dcb]` a `bg-dark-blue-500`; rótulos a 12 px; bloque «Ubicación» más bajo en móvil; estados vacíos compactos.
- Sin hacer: etiquetas de deporte del hero (son `li` de texto, no enlaces).
