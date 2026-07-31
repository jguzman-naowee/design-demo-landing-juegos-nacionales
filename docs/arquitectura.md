# Arquitectura de la landing

Documento vivo. Registra las decisiones que no son evidentes leyendo el código.

## Contexto

Esta landing se construye **antes** que el CMS Central que la va a alimentar
(ver `CMS Central.md` en el vault). El objetivo del diseño es que el día que el
CMS exista, conectarlo sea un cambio de configuración y no una reescritura.

El antecedente que se quiere evitar está documentado: en `landing-web-suid` la
llamada al API quedó **comentada** dentro del service y el JSON local se volvió
la fuente permanente. Ocho meses después seguía editándose a mano.

## Decisiones

### D1 — La fuente de contenido es un adaptador, no un `if`

`ContentSource` es una interfaz con dos implementaciones (`fixtureSource`,
`cmsSource`) y la selección vive en una variable de entorno.

**Por qué:** volver a fixtures comentando código no deja rastro y no falla en
CI. Cambiar de fuente por configuración sí es visible y reversible.

**Costo aceptado:** hay que mantener las dos implementaciones alineadas contra
el mismo contrato mientras el CMS no exista.

### D2 — Frontera DTO / dominio

Los componentes solo conocen `content/types`. Los adapters son el único código
que sabe cómo responde el CMS.

**Por qué:** el CMS todavía no existe, así que los DTO de hoy son una hipótesis
razonada, no un contrato. Cuando `@naowee-tech/cms-client` publique los tipos
generados por Payload, el cambio se contiene en `content/dto` y
`content/adapters`.

### D3 — Rich text estructurado, nunca HTML

`RichText` es el único punto de renderizado de texto enriquecido, y el lint
prohíbe `dangerouslySetInnerHTML`.

**Por qué:** problema P2 del análisis. HTML crudo sin sanitizar, con estilos
inline y clases Tailwind del consumidor dentro del contenido. El contenido no
debe cargar la presentación.

**Pendiente:** el serializer de Lexical. Hasta entonces `RichText` solo pinta la
variante `plain` de las fixtures.

### D4 — Páginas compuestas por bloques desde el día 1

Incluso la home se arma con `BlockRenderer` en vez de tener un layout propio.

**Por qué:** si la home se escribe a mano y luego hay que "hacerla editable", el
trabajo es rehacerla. Arrancar con bloques cuesta lo mismo hoy y no cuesta nada
después.

**Límite:** un editor elige, ordena y configura bloques sin deploy. Crear un
*tipo* de bloque nuevo es trabajo de desarrollo. El CMS no es un maquetador.

### D5 — El locale es parámetro desde el día 1, pero no hay rutas `/[locale]`

**Por qué:** el CMS arranca con `localization` en `es`/`en` porque activarlo
sobre contenido existente es una migración cara (condición 1 del análisis). La
landing, en cambio, se sirve solo en español por ahora, y montar rutas por
locale sin traducciones reales es ceremonia sin beneficio.

**Cómo se completa:** añadir el segmento `[locale]` en `app/`, un middleware de
detección, y pasar `params.locale` donde hoy va `DEFAULT_LOCALE`. Ni el modelo
de datos ni los servicios cambian.

### D6 — Server Components y caché por defecto

Los datos se obtienen en el servidor y las páginas se sirven con ISR
(`revalidate`). No hay React Query en el árbol.

**Por qué:** el contenido editorial cambia poco y se lee mucho. Es el problema
P7 del análisis (lectura pública sin caché) resuelto de raíz.

**Cuándo revisar:** si entra contenido en vivo (resultados en tiempo real,
medallería durante competencia), esas secciones sí van a necesitar cliente y
polling o websockets. Se añade como isla, no cambiando la estrategia global.

## Rarezas de Next 16 ya verificadas

Para que nadie las vuelva a investigar:

- **`notFound()` responde 200, no 404.** Es comportamiento documentado: Next
  devuelve 200 en respuestas *streamed* y 404 en las no-streamed, y compensa
  inyectando `<meta name="robots" content="noindex">`. Verificado en el build de
  producción: el meta está presente en la página de una noticia inexistente y
  ausente en una real. Las rutas que no existen del todo (`/ruta-inventada`) sí
  responden 404, porque se resuelven en el router sin renderizar.
  Ref: `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/not-found.md`.
- **`Pagination` es Server Component a propósito.** Lleva una prop `buildHref`
  que es una función, y las funciones no cruzan la frontera a un Client
  Component. Como solo pinta enlaces, no necesita ser cliente.

## Pendiente

| Tema | Fase | Nota |
|---|---|---|
| Serializer de Lexical en `RichText` | F3 | Llega con `@naowee-tech/cms-client` |
| Ruta de revalidación on-demand + webhook del CMS | F4 | `REVALIDATE_SECRET` |
| Host de S3/CloudFront en `next.config.ts` | F4 | Hoy hay un placeholder |
| Paleta y tipografía oficiales | — | Los tokens de `globals.css` son placeholder |
| `sitemap.ts` y `robots.ts` | — | Requieren el dominio definitivo |
