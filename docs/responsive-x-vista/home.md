# Home · `/`

`src/modules/home/` — `HomeView`, `HeroLayers`, `HeroMascot`, `HeroFlagMarquee`,
`MainAccessSection`, `NewsSection`, `GallerySection`. Banner: `components/UX-UI/Banner.tsx`.

Sin desborde horizontal en ningún ancho (320–1920).

## Problemas

### P1 · Banners con el texto dentro de la imagen

- **Hero («INSCRÍBE AQUÍ tus deportes»):** el mensaje vive en el PNG. A 320–390 el rótulo queda
  de ~16 px de alto y la barra de accesibilidad lo corta por la derecha.
- **Banner de Naki («¡CONOCE A NAKI, ÉL ES QUIEN TE ACOMPAÑARÁ…»):** a 390 la imagen se recorta
  con `object-cover` y el texto pierde el final de cada línea («ÉL E», «ACOMPAÑA»).
- Además es texto que un lector de pantalla solo recibe por el `alt`, y que el alto contraste y
  el aumento de letra no alcanzan.

**✅ Parcial (27-nov):** el hero ya está en capas con `alt` HTML; el rótulo sigue siendo imagen y no se rehace sin arte nuevo.
Naki: `object-position` 70 % en <sm para que quepa el texto (la mascota queda cortada a la izquierda; pendiente arte móvil)
y `alt` con el texto completo (antes `alt=""`, contra la propia regla de `Banner`).

**Plan**

1. Separar arte y texto: imagen de fondo sin rótulos y el mensaje como HTML encima.
2. Si el arte no se puede rehacer ahora: recorte de arte dedicado para móvil (`<picture>` o
   `sizes` con una pieza vertical) donde el texto quepa entero.
3. Mientras tanto, `object-position` que priorice el texto y no la mascota.

### P1 · La mascota tapa la tira de banderas

**✅ Arreglado (27-nov):** la marquesina va por delante de la mascota y baja a `bottom-[2%]`; medido de 390 a 1920,
el borde superior de las banderas queda por debajo del rótulo «Córdoba – Sucre 2027».

A 1440 y 1920 el cuerpo de Naki y el rótulo «CÓRDOBA – SUCRE 2027» quedan encima de 4–6
banderas de la marquesina. A 768 tapa dos. Subir la marquesina de capa o dejarle un hueco.

### P1 · Tarjetas de noticia a sangre: se corta el arte

Las noticias alternan imagen a sangre izquierda y derecha. A 768 la segunda tarjeta corta el
arte del comunicado («MUNICADO / CIAL»). A 1440+ la imagen arranca en x=0 mientras el resto
del contenido respeta la columna de 1240 px.

- Confirmar con diseño si la sangre es intencional. Si lo es, que el recorte no coma texto
  (el arte del comunicado tiene texto dentro: mismo problema que los banners).
- Si no lo es, meter la imagen en `max-w-site`.

### P1 · Títulos de noticia cortados

**No hecho (27-nov):** el `line-clamp-2` está en `src/modules/news/components/NewsFeature.tsx:69`, fuera de mi alcance.
Cambio sugerido: `line-clamp-3 lg:line-clamp-none` en ese `h3`.

«En total, 47 escenarios se proyectan para albergar los…» se corta a 2 líneas en todos los
anchos, incluso a 1440 donde sobra espacio. Subir a 3 líneas en móvil y sin tope en `lg+`.

### P1 · Controles del carrusel de galería

**✅ Arreglado (27-nov):** flechas de 44 px, puntos en botones de 24 x 24 con el punto dentro, flecha deshabilitada a 60 %.

- Flechas de 32 × 32 px.
- Puntos de 24 × 8 px (el punto activo es más ancho, el resto mide 8 de alto).
- La flecha «Anterior» queda deshabilitada casi invisible sobre la foto.

**Plan:** flechas a 44 px; puntos con zona de toque de 24 × 24 mínimo (`::before`) o reemplazar
por contador «1 / 6» en móvil.

### P2 · Carrusel sin etiqueta de región

**✅ Arreglado (27-nov):** `ul` con `tabIndex=0` y `aria-label` («Diapositivas de …», es/en).

`ul.overflow-x-auto` sin `role`, `aria-label` ni foco. Ver [transversal §3](00-transversal.md#3-tablas-dentro-de-un-contenedor-con-scroll).

### P2 · Ocho imágenes sin `src` en el render

**Descartado (27-nov):** son las banderas del tramo duplicado de la marquesina, `loading="lazy"` y fuera de pantalla:
`currentSrc` vacío porque aún no se piden, no porque falten.

8 `<img>` de 56 × 32 con `src` vacío y `alt=""` en todos los anchos (probablemente banderas de
la marquesina que se duplican para el bucle). Verificar que no sean peticiones perdidas.

## Variantes que faltan

- Arte móvil del hero y del banner de Naki.
- Tablet (768): los accesos van a 3 columnas y «Deportes y manuales» parte en dos líneas; está
  bien, pero la sección de noticias salta directo al diseño de escritorio a sangre.

## No tocar

- Accesos principales: 1 columna en móvil, 3 desde `md`. Proporción y rótulos correctos.
- `h1` oculto para lectores («Juegos Nacionales y Paranacionales»).
- Bloque «Aliado estratégico / Síguenos»: apila bien y los íconos miden 44 px.
- Encabezado «Galería multimedia» + botón «Ver más fotos»: apilan en móvil, en línea desde `md`.
