# Voluntarios · `/voluntarios` y `/voluntarios/inscripcion`

`src/modules/voluntarios/` — `VoluntariosView`, `VolunteerSignupView`, `VolunteerForm`.

Sin desborde en ningún ancho. Las dos vistas están bien adaptadas.

## `/voluntarios`

### P2 · Seis tarjetas de área apiladas

**✅ Arreglado (27-nov):** en móvil, tarjeta horizontal con ícono a la izquierda; 2 columnas desde `sm`.

«Alojamiento», «Transporte», «Escenarios», «Accesibilidad», «Atención», «Coordinación»: una
columna de tarjetas de ~210 px, 1.300 px en total a 390. A 2 columnas desde 360 con ícono
arriba cabrían, o tarjeta horizontal (ícono a la izquierda).

### P2 · Cifras

**✅ Arreglado (27-nov):** en móvil, número y rótulo en fila; tres columnas desde `sm`.

«3.000+ / 13 / 6» en tres tarjetas en fila: a 390 «Voluntarios convocados» y «Áreas de apoyo»
parten en 2 líneas con el número a 28 px. A 320 revisar que «3.000+» no toque el borde.

### P2 · Bajada del hero tapada

«Haz parte del equipo que hace posibles▮». Transversal §1.

### No tocar

- Intro con botón «Quiero ser voluntario» de 48 px.
- «Requisitos» como lista con viñeta verde.
- «Cómo inscribirte» con pasos numerados.
- Jerarquía `h2` / `h3` por sección.

## `/voluntarios/inscripcion`

### P1 · Formulario a una columna en todos los anchos

**✅ Arreglado (27-nov):** tope `max-w-180` en el formulario; las parejas ya iban en dos columnas desde `md`.

A 1440 los campos corren a todo el ancho de la columna (~936 px) y los textos de ayuda también.
Dos columnas desde `md` para pares naturales (primer/segundo nombre, primer/segundo apellido,
tipo/número de documento) y tope de ancho para el formulario (~720 px).

### P1 · Campo de fecha nativo

**No aplicado (27-nov):** `DateField` es un filtro en píldora sin `id`/`name`/`required`; no encaja en el formulario. Se deja el `type="date"` nativo.

`input type="date"` con marcador «dd/mm/yyyy»: en inglés y con formato distinto según el
navegador. El sitio ya tiene `components/UX-UI/DateField.tsx`. Usarlo.

### P2 · Atributos de teclado móvil

Verificar `inputmode="numeric"` en documento y celular, `autocomplete` (`given-name`,
`family-name`, `email`, `tel`, `bday`) y `type="email"`. No se inspeccionó el marcado.

### P2 · Miga larga

«Inicio › Voluntarios › Inscripción de voluntarios» ocupa todo el ancho a 390 y a 320 parte
en dos líneas.

### No tocar

- Campos de 48 px de alto, rótulo arriba, asterisco rojo en obligatorios.
- Nota «Los campos marcados con * son obligatorios» antes del formulario.
- Secciones «Datos personales», «Contacto», «Voluntariado».
- Casilla de autorización con texto que parte bien.
- Botón «Enviar inscripción» a ancho completo en móvil.
