@AGENTS.md

# landing-national-para-games

Landing de los Juegos Paranacionales. Next.js 16 (App Router) + React 19 +
Tailwind v4. Se construye para consumir el **CMS Central** (Payload) cuando
exista; hoy corre con fixtures locales.

Contexto de fondo: `Obsidian Vault/01 Proyectos/CMS Central/CMS Central.md`.

## Reglas duras

### 1. Nada de HTML crudo del contenido

El contenido enriquecido llega como **JSON estructurado (Lexical)**, nunca como
HTML. `dangerouslySetInnerHTML` está prohibido y el lint lo bloquea
(`react/no-danger`). El único punto de renderizado es
`components/UX-UI/RichText.tsx`.

*Por qué:* es el problema P2 del análisis del CMS — HTML sin sanitizar (XSS
almacenado) que además cargaba las clases Tailwind del consumidor, de modo que
el contenido decidía la presentación. Aquí el CMS aporta estructura y la landing
decide su diseño.

### 2. Estados vacíos obligatorios

Todo componente que renderice datos que puedan venir vacíos (grillas, listas,
tablas, secciones por jornada) **debe** manejar su estado vacío.

- Usar `EmptyState` (`@/shared/components/EmptyState`).
- **Conservar el encabezado/título de la sección**; reemplazar solo el *cuerpo*.
  Por eso `Section` separa encabezado de cuerpo.
- Con filtros, diferenciar el mensaje: "sin resultados para los filtros
  seleccionados" vs "aún no hay contenido".
- Aplica también a sub-estados (una jornada sin actividades dentro de un
  cronograma que sí tiene otras).

### 3. Ningún componente conoce la forma del CMS

Flujo obligatorio, en un solo sentido:

```
CMS → DTO (content/dto) → adapter (content/adapters) → modelo (content/types) → componente
```

- Los componentes importan **solo** de `content/types`.
- `content/dto` no se importa fuera de `content/adapters` y `content/services`.
- La fuente activa se elige por variable de entorno en `content/services/index.ts`.
  **Nunca comentar una llamada al API para volver a fixtures** — ese fue el
  fallo que dejó a `landing-web-suid` con el CMS muerto y un JSON local
  permanente.

### 4. Los errores se lanzan, no se devuelven

`http` lanza `HttpError`. Nada de `catch { return error.response }`: convierte un
fallo de red en "todo bien, sin datos" (problema P10).

### 5. El locale es un parámetro, no una constante

Aunque hoy solo se sirva `es`, toda la capa de contenido acepta `locale`. El CMS
arranca con `localization` en `es`/`en` y activarlo después es una migración
cara. Cuando entre `en`: añadir el segmento `[locale]` en `app/` y pasar
`params.locale` donde hoy va `DEFAULT_LOCALE`.

### 6. Las galerías de la demo nunca se muestran vacías

Mientras la landing sea demo, toda galería de fotos (delegación, deporte, escenario…)
se llena con fotos de stock de Pexels (`public/images/galeria/`) cuando no tiene
propias, vía `dummyPhotosFor(key)` en `content/services/dummyPhotos.ts`. La cantidad
(2 a 7) y el orden salen de la clave, para que haya fichas con más y con menos fotos.
Sin miedo: es relleno declarado, no contenido real.

*Excepción a la regla 2:* en galerías no hay `EmptyState`. Cuando entre contenido real
del CMS, `dummyPhotosFor` se retira de las vistas.

## Añadir un bloque de página

Cuatro pasos, siempre los mismos:

1. Variante en el union `Block` — `content/types/index.ts`
2. `case` en `content/adapters/blocks.ts`
3. Componente en `content/blocks/`
4. Entrada en el switch de `content/blocks/BlockRenderer.tsx`

El switch es exhaustivo: si se olvida el paso 4, falla la compilación.
En el CMS hay que crear el bloque equivalente en la config de Payload.

## Estructura

```
src/
  app/                  App Router. La page.tsx solo monta una view.
  config/site.ts        LANDING_SLUG y metadatos del sitio.
  i18n/                 Locales y diccionario de UI (no contenido editorial).
  content/
    types/              Modelo de dominio. Lo que consumen los componentes.
    dto/                Forma del CMS por el cable (snake_case, relaciones).
    adapters/           DTO → dominio. Única frontera que conoce el CMS.
    services/           contentSource (contrato) + fixtureSource + cmsSource.
    fixtures/           Contenido de demo. Desechable.
    blocks/             Un componente por bloque + BlockRenderer.
  components/
    layout/             Header, Footer, MobileNav.
    UX-UI/              Primitivas: Container, Section, Title, Button, Card…
  modules/<feature>/    components/ views/ (+ hooks/ services/ si hacen falta)
  shared/               EmptyState, Pagination, Skeleton, tipos compartidos.
  services/             baseRequest (cliente HTTP único).
  lib/                  cn, formateadores.
```

## Convenciones

- **Server Components por defecto.** `"use client"` solo donde haya estado o
  eventos (hoy: `MobileNav`, `Pagination`, `error.tsx`).
- **React Compiler activo.** No escribir `useMemo`/`useCallback` a mano.
- **Tokens de diseño en `app/globals.css`** (`@theme`). No hardcodear colores ni
  anchos en componentes. La paleta actual es placeholder hasta que haya manual
  de marca.
- **Nada de `dark:`.** La landing es light-only.
- **Accesibilidad no negociable** — es deporte paralímpico. `alt` en toda imagen
  (el CMS lo exige), foco visible, `prefers-reduced-motion` respetado, salto al
  contenido.
- Datos que vengan del backend, en `snake_case`; el dominio, en `camelCase`. El
  adapter traduce.
