# Mascota · `/mascota`

✅ (27-nov): en <sm sin borde ni padding; etiquetas en brand-primary-50 con texto verde. Pendiente: título bajo la barra de accesibilidad (transversal §1).


`src/modules/mascota/views/MascotaView.tsx`.

Sin desborde en ningún ancho. Vista limpia.

## Problemas

### P2 · Tarjeta dentro de tarjeta en móvil

El contenido va en una tarjeta con borde y ~28 px de margen interno sobre los 20 px del
contenedor: al texto le quedan ~290 px a 390 y ~225 a 320. En `< sm`, quitar el borde y el
margen interno de la tarjeta.

### P2 · Título y barra de accesibilidad

«Naki, personaje oficial» y la tarjeta quedan bajo la barra a 390. Transversal §1.

### P2 · Etiquetas de valores

«Biodiversidad», «Sostenibilidad», «Unión», «Resiliencia»: no son interactivas pero parecen
botones (fondo verde lleno, igual que el botón principal). Bajarles el peso visual
(fondo `brand-primary-50`, texto verde) para no competir con las acciones.

### P2 · Ilustración

Naki con el arco ocupa todo el ancho de la tarjeta en móvil: bien. A 768–1024 comprobar que
texto e ilustración vayan en dos columnas y que la imagen no supere su tamaño natural.

## No tocar

- Párrafos con interlineado amplio.
- Ilustración sin recorte (`object-contain`).
- Hero con bajada de una línea.
