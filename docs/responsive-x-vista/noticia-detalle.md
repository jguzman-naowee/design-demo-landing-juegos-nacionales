# Detalle de noticia · `/noticias/[slug]`

✅ (27-nov): cuerpo max-w-prose y 18px en lg+, h1 con text-balance, miga solo con el padre en <sm, autoría en la línea de fecha. Pendiente: verificar tamaño de texto en lg (el overlay de error de dev tapa la página).


`src/modules/news/views/PostDetailView.tsx`, `components/UX-UI/RichText.tsx`,
lateral de accesos `components/layout/AccessAside.tsx`.

Auditada con `/noticias/47-escenarios-para-los-juegos-deportivos`. Sin desborde.

## Problemas

### P1 · Línea de lectura demasiado larga en escritorio

A 1440 el cuerpo corre a **936 px a 16 px**: ~150 caracteres por línea (lo cómodo son 60–75).
Medido en 10 párrafos. A 1920 es igual.

**Plan:** `max-w-prose` (~65ch) en el cuerpo y subir el texto a 17–18 px en `lg+`. La imagen
puede seguir más ancha que el texto.

### P1 · Título del hero en móvil

28 px en 5 líneas a 390; la barra de accesibilidad corta el final de dos líneas («Nacionale▮»,
«2027▮»). Transversal §1. Además, `text-balance` para repartir mejor las líneas.

### P2 · Miga con el título completo

«Inicio › Noticias › En total, 47 escenarios se…» se trunca. En móvil, cortar la miga en el
padre («‹ Noticias»).

### P2 · Lateral de accesos

A 1440 el lateral (Calendario, Documentación, Deportes) va a la derecha: bien. Verificar dónde
cae por debajo de `lg` (no se vio en la captura de 390 dentro de los primeros 3.000 px:
probablemente queda al final, tras el artículo). Si es así, está correcto.

### P2 · Autoría

«Autoría: Prensa Mindeporte Fabián Rozo» va bajo la foto, separada de la fecha (que está en
el hero y otra vez al inicio del cuerpo: «Sincelejo, mayo 16 de 2025»). Unificar fecha y
autoría en una línea.

## No tocar

- **Cuerpo en móvil:** 16 px, interlineado amplio, párrafos bien separados, ancho completo
  con margen de 20 px.
- Imagen principal con radio y proporción estable.
- `h1` único; el contenido entra por `RichText` (regla 1 del `CLAUDE.md`): no meter HTML crudo
  para arreglar tipografía.
- Hero más bajo que el de las vistas de listado.
