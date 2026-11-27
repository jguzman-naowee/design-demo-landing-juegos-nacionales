# Galería · `/galeria`

`src/modules/gallery/` — `GalleryView`, `GalleryAlbums`, `PhotoGrid`, `PhotoCard`.
Pestañas: `components/UX-UI/Tabs.tsx`. Visor: `Lightbox.tsx`, `imageViewer/`.

## Problemas

### P0 · Las pestañas de álbum se salen de la pantalla

- **A 320:** el documento mide 342 px. La tercera pestaña («Implementación deportiva», 137 px)
  termina en x=342 y arrastra toda la página.
- **A 390:** no desborda el documento, pero la tercera pestaña parte en dos líneas
  («Implementació▮ / deportiva») y queda bajo la barra de accesibilidad.
- Con más álbumes o con el locale `en` se rompe a cualquier ancho de móvil.

**Causa:** `Tabs.tsx` — `<ul className="flex items-end gap-0">` sin `overflow-x-auto` ni
`flex-wrap`, y pestañas con `px-4` fijo.

**✅ Arreglado (27-nov):** `no-scrollbar overflow-x-auto whitespace-nowrap` en `Tabs.tsx`; **✅ (27-nov):** degradado de borde (`scroll-shadow-x`) y la pestaña activa se centra al montar/cambiar (`TabsScroller.tsx`). Re-medido a 320: sin desborde.

**Plan original:** `overflow-x-auto` + `no-scrollbar` + `whitespace-nowrap` en la lista, con
degradado en el borde derecho y la pestaña activa llevada a la vista. `Tabs` es compartido
(también en `/soporte`): el arreglo sirve a los dos.

### P1 · Visor de fotos sin auditar

**✅ Arreglado (27-nov):** cierre y flechas a 44px (`Lightbox.tsx`). Resto del visor ya estaba bien: `<dialog>` nativo, Escape, foco y bloqueo de scroll.

El script no logró abrir el lightbox. Revisar a mano en móvil: cierre de 44 px, gesto de
deslizar, zoom con dos dedos, que no haya scroll del fondo, y apaisado.

### P2 · Pie de foto en 2–3 líneas descuadra la grilla

**✅ Arreglado (27-nov):** `line-clamp-2 min-h-12` en `PhotoCard.tsx`.

«Comunicado oficial del Ministerio del Deporte» ocupa 3 líneas y su vecina 1: las filas quedan
desalineadas. `line-clamp-2` o alto mínimo de pie.

### P2 · Todas las fotos con la misma fecha

«20 de octubre de 2025» en las ocho. Dato de demo; si no aporta, ocultar la fecha en la grilla.

### P2 · Título del hero tapado

«Galería de fotos▮». Transversal §1.

## No tocar

- **Grilla a 2 columnas en móvil**, proporción 3:2 uniforme, radio consistente.
- Botón «Ver más fotos» centrado.
- Pestañas como enlaces con `scroll={false}` (no pierde la posición al cambiar de álbum).
- Relleno con `dummyPhotosFor` (regla 6): la galería nunca vacía.
