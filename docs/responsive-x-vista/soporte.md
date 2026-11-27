# Soporte técnico · `/soporte` y `/soporte?seccion=directorio`

`src/modules/support/` — `SupportView`, `SupportSections`, `SupportRequestForm`,
`SupportDirectory`, `FaqList`.

Sin desborde en ningún ancho. `?seccion=directorio` dio métricas idénticas a `/soporte`:
revisar que el parámetro realmente cambie de sección (el último commit oculta el selector
«mientras haya una sola»; puede ser lo esperado).

## Problemas

### P1 · Texto justificado en móvil

La introducción va con `text-justify` (`SupportView.tsx:52`; el mismo valor existe en
`components/UX-UI/lexical/LexicalRenderer.tsx:52`, así que también puede llegar por contenido
enriquecido). A 390 abre ríos de espacio entre palabras
(«a  la  plataforma  o  requiere  asistencia»). Es además una barrera de lectura conocida
para dislexia. **✅ Arreglado (27-nov):** quitado `text-justify` de `SupportView.tsx:52`. Queda `LexicalRenderer.tsx:52`.

### P1 · Pestaña tapada

«Generar solicitud | Consultar solicitud»: a 390 la segunda pestaña queda bajo la barra de
accesibilidad. Transversal §1.

### P1 · Formulario a una columna en escritorio

**✅ Arreglado (27-nov):** tope `max-w-180` y `max-w-prose` en la introducción; parejas ya en `md`.

Igual que en [voluntarios](voluntarios.md): a 1440 los párrafos corren a 936 px y los campos
a todo el ancho. Dos columnas desde `md` y tope de ancho.

### P2 · Título del hero

«Soporte técnico con plataforma▮»: la barra corta la segunda línea a 390.

### P2 · Marcadores de campo

«Escribe tus nombres», «nombre@correo.com», «300 000 0000»: correctos como ejemplo, pero no
deben ser la única instrucción. Los rótulos están arriba: bien.

### P2 · Área de texto

**✅ Arreglado (27-nov):** `rows={5}`; `resize-y` ya estaba en `TextArea`.

«¿Cómo podemos ayudarte?» arranca con ~100 px de alto. En móvil, 4–5 líneas mínimo y
`resize: vertical`.

## No tocar

- Pestañas como enlaces con URL propia (`components/UX-UI/Tabs.tsx`): decisión documentada.
- Campos de 48 px, rótulos arriba, asterisco en obligatorios.
- Sección «Datos personales del usuario» con separador.
- El selector de secciones oculto mientras haya una sola (commit `eb7c5ab`).
