# Delegaciones · `/delegaciones`

`src/modules/delegaciones/views/DelegacionesView.tsx`.

Sin desborde en ningún ancho. Vista bien resuelta.

## Problemas

### P2 · 34 banderas a 2 columnas

**✅ Hecho (27-nov):** 3 columnas desde 360 (`gap-x-3` en móvil).

A 390 son 17 filas de ~175 px: ~3.000 px de scroll para ver todas. Probar 3 columnas desde 360
(banderas de ~105 px siguen siendo reconocibles) o un buscador por nombre arriba.

### P2 · «34 delegaciones» bajo la barra de accesibilidad

El contador queda parcialmente tapado a 390. Se resuelve con
[transversal §1](00-transversal.md#1-barra-de-accesibilidad).

### P2 · Bajada del hero ancha en escritorio

1.024 px de ancho a 16 px (`md:max-w-4xl` en `PageHero`): ~150 caracteres por línea. Bajar a
`max-w-2xl`. Aplica a todos los `PageHero`.

## No tocar

- Grilla de banderas: 2 columnas en móvil, más desde `md`. Proporción 3:2 uniforme, nombre en
  mayúsculas debajo, sin truncar («BOGOTÁ D.C.», «SAN ANDRÉS Y PROVIDENCIA»).
- Toda la tarjeta es el enlace.
- Hero con contador.
