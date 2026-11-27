# Ficha de deportista · `/deportistas/[id]`

`src/modules/deportistas/views/AthleteProfileView.tsx`, `AthleteEvents`, `BackLink`.

Auditada con `/deportistas/1`. Sin desborde en ningún ancho. Vista sencilla, pocos problemas.

## Problemas

### P2 · La foto ocupa media pantalla en móvil

**✅ Hecho (27-nov):** foto de 160 px por debajo de `md`.

El marcador de foto mide ~290 × 310 px a 390: el nombre, la delegación y el deporte quedan
bajo el pliegue. Reducir a ~160 px o ponerla en fila con el nombre.

### P2 · Nombre repetido

**✅ Hecho (27-nov):** el nombre bajo la foto solo desde `md`.

El nombre aparece en la miga, en el `h1` del hero y otra vez bajo la foto. En móvil son tres
veces en una pantalla. Quitar el de la tarjeta por debajo de `md`.

### P2 · Aire muerto con estados vacíos

**✅ Hecho (27-nov):** estados vacíos con `py-6` en móvil.

«Medallas» y «Prueba» vacíos dejan ~500 px en blanco antes del footer (la sección «Prueba»
reserva mucho alto para un mensaje de una línea). Bajar el `min-h` del estado vacío en móvil.

### P2 · Título del hero y barra de accesibilidad

«Adriana Acosta▮ Ramírez»: la barra corta la primera línea. Se resuelve con
[transversal §1](00-transversal.md#1-barra-de-accesibilidad).

### P2 · Miga de 18 px de alto

Las migas («Deportistas», «Inicio») miden 18 px de alto. Tienen `after:absolute` que amplía la
zona; confirmar que la ampliación llega a 44 px de alto.

## No tocar

- Botón «volver» de 44 px bajo el hero.
- Tarjetas «Delegación» y «Sexo» a ancho completo, con bandera.
- Tarjeta «Deporte» con pictograma y nombre grande: parte bien en dos líneas.
- Estados vacíos conservando el encabezado de sección.
