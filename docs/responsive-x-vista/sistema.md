# Vistas de sistema: próximamente, 404 y bloqueo

## Bloqueo · `/bloqueo`

`src/app/bloqueo/page.tsx`. La reescribe `src/proxy.ts` cuando el ambiente está bloqueado.

### P0 · Se pinta con header, footer y barra de accesibilidad

**✅ Arreglado (27-nov):** header, footer, barra y salto al contenido llevan `data-site-chrome` y la página `data-lock-screen`;
`html:has([data-lock-screen]) [data-site-chrome] { display: none }` (`globals.css`) los oculta, lo que también los saca del
tabulador y de lectores. No se usó grupo de rutas: un layout anidado no puede quitar lo del raíz y mover las demás rutas
choca con el trabajo en paralelo. Funciona igual con la reescritura del proxy porque depende de lo renderizado, no de la URL.
El `<main>` anidado pasó a `<div>`. **No verificado** con el proxy reescribiendo de verdad (no se tocó el servidor compartido).

El comentario de la página dice: «No usa el layout con header y footer: durante el bloqueo no
debe haber navegación a ninguna parte». En el render (visitando `/bloqueo` directo):

- Sale el header completo con el menú hamburguesa, el footer entero y la barra de accesibilidad.
- La página mide 2.900 px de alto en móvil; la pieza gráfica ocupa ~220 px y queda entre dos
  franjas blancas.
- Las métricas de enlaces coinciden con las del resto de páginas: la navegación está activa.

**Causa:** `app/layout.tsx` monta `<Header />`, `<Footer />` y `<AccessibilityBar />` sin
condición (líneas 115–120) y `app/bloqueo/` cuelga de ese layout. No hay un grupo de rutas que
la aísle.

**Plan:** mover `bloqueo` a un grupo de rutas con layout propio (`app/(bloqueo)/bloqueo/`) o
que el layout raíz no monte el caparazón en esa ruta. Leer antes la guía de layouts en
`node_modules/next/dist/docs/` (el `AGENTS.md` lo exige: esta versión de Next tiene cambios).
**Verificar también el caso real**, con el proxy reescribiendo: aquí solo se probó la URL directa.

### P1 · La pieza queda diminuta en móvil

**Pendiente de arte (27-nov):** no existe la pieza vertical; no se inventó ninguna. Cuando llegue: `<picture>` con dos
fuentes (patrón de `Banner.tsx`) y mantener `object-contain`.

Imagen 16:9 con `object-contain` dentro de `min-h-dvh`. En vertical la pieza mide 390 × 220 y
el texto de adentro («XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales») queda
de ~6 px. Hace falta **una pieza vertical para móvil** (`<picture>` con dos fuentes).

### No tocar

- `h1.sr-only` con el mensaje y el mismo texto en el `alt`: la página no queda vacía para
  lector de pantalla.
- `object-contain`: no recortar una pieza que tiene texto dentro.
- `robots: noindex`.

## Página no encontrada · `not-found`

`src/app/not-found.tsx`. Sin desborde.

### P1 · Texto tapado por la barra

**✅ Resuelto (27-nov)** con la barra recogida por defecto (transversal §1).

«Página no encontrad▮» y «La página que buscas no existe o fue m▮»: la barra de accesibilidad
corta las dos líneas a 390. Transversal §1.

### P2 · Error de consola

Un error en consola en todos los anchos. Es el 404 de la propia petición (esperado), pero
confirmar que no haya otro. **✅ Confirmado (27-nov):** es el único.

### P2 · Mucho footer

El mensaje ocupa ~400 px y el footer ~2.200. Ver [transversal §8](00-transversal.md#8-footer).

### No tocar

- «404» grande y tenue, título, texto y botón «Ir al inicio» centrados.
- `h1` de 24 px en móvil y 36 px desde `md`.

## Próximamente · `[...slug]`

`src/modules/coming-soon/views/ComingSoonView.tsx`. Auditada con `/tutoriales`. Sin desborde.

### No tocar

- Usa `PageHero` con el nombre de la sección («Videotutoriales») y miga.
- Es la página más simple del sitio y sirvió de línea base para las métricas del caparazón:
  todo lo que falla aquí es del header, la barra o el footer, no de la vista.

### P2

- Mismo desbalance contenido/footer que el 404.
