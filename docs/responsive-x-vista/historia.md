# Historia · `/historia`

✅ (27-nov): riel con role=region, aria-label y tabIndex; flechas de 44px también en móvil; estadísticas en 3 columnas; párrafos con max-w-prose; insignias text-xs. Pendiente: bajada del hero (PageHero, compartido).


`src/modules/historia/` — `HistoriaViewA`, `HistoriaHero`, `TimelineRail`, `Cierre2027`.

Sin desborde en ningún ancho.

## Problemas

### P1 · Línea del tiempo: dos carruseles sin pista ni foco

`TimelineRail.tsx:121` y `:160`:

- Carril de tarjetas: 350 px visibles de 4.050 (a 1440: 1.064 de 11.904).
- Carril de años: 390 visibles de 1.312.
- Ninguno tiene `role`, `aria-label` ni `tabindex`. No hay flechas visibles en móvil.
- En escritorio un carrusel de 11.904 px sin botones solo se recorre con trackpad horizontal.

**Plan:** flechas anterior/siguiente de 44 px, región etiquetada, y que el carril de años
funcione como índice (ya parece hacerlo: «1928» activo). En escritorio, mostrar 3 tarjetas.

### P2 · Insignias a 11 px

«HITO» e «IMAGEN» en `text-2xs`. 12 px.

### P2 · Estadísticas de la tarjeta

«12 delegaciones / 300 deportistas / 7 deportes»: a 390 quedan dos arriba y una sola abajo.
Tres columnas iguales (`grid-cols-3`) caben.

### P2 · Párrafos anchos en escritorio

Bajada del hero a 1.024 px y párrafos a 936 px (a 1440). Tope de ~70 caracteres.

### P2 · Bajada del hero tapada por la barra

«Una historia que comenzó hace casi un s▮». Transversal §1.

## No tocar

- Intro «Los Juegos que reúnen a Colombia» con interlineado amplio: lectura cómoda en móvil.
- Botón «Edición 2027» con ancla.
- Foto histórica a ancho completo con esquinas redondeadas.
- Cierre «Córdoba – Sucre 2027» con botón «Conoce el personaje».
- `dt.sr-only` en las estadísticas: semántica correcta.
