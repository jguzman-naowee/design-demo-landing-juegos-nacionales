# Sedes · `/sedes`

`src/modules/sedes/` — `SedesView`, `SedesExplorer`, `SedeCard`, `SportBubbles`.

Sin desborde en ningún ancho.

## Problemas

### P1 · Botones de pictograma de 36 px

22 botones redondos por tarjeta («Ver los 11 deportes de Montería», «+48», «+5») de 36 × 36,
pegados entre sí con ~8 px de separación. Subir a 44 o ampliar la zona con `::after` y más `gap`.

### P1 · Píldoras de resumen descentradas en móvil

«2 Sedes principales», «9 Subsedes», «2 Subsedes alternas»: a 390 la segunda queda cortada
bajo la barra de accesibilidad y la tercera cae sola, centrada, en otra fila. Apilar las tres
o usar una fila con scroll y `snap`.

### P2 · Página larga en móvil

13 tarjetas a una columna con foto de 150–170 px: 7.200 px. Para subsedes y alternas, tarjeta
compacta (foto a la izquierda de 96 px, datos a la derecha) por debajo de `sm`.

### P2 · Mismas dos fotos en todas las tarjetas

Las 13 sedes alternan dos imágenes de relleno. Es relleno declarado (regla 6), pero conviene
variar con `dummyPhotosFor(key)` para que la demo no parezca rota.

### P2 · Sección «2 sedes alternas»

En móvil va dentro de una tarjeta con fondo propio y margen interno: las tarjetas quedan 50 px
más estrechas que el resto. Quitar el margen interno en `< sm`.

### P2 · Bajada de sección ancha en escritorio

«Concentran la mayor parte de los deportes.» corre a 1.176 px. No molesta por ser corta.

## No tocar

- **Jerarquía por nivel:** principales con tarjeta grande (nombre a 28 px, escenarios y trofeos
  a la derecha), subsedes con tarjeta media, alternas con «Solo Ciclismo de Pista».
- Títulos de sección en dos pesos («**2 sedes** principales»).
- Grilla: 1 columna en móvil, 2 desde `sm`, 3 desde `lg`.
- Fila de departamento con bandera + contador de escenarios.
- Las tres píldoras de resumen en una fila a 768+.

## ✅ Hecho (27-nov, datos B)

- Píldoras de resumen apiladas en móvil; botones de pictograma de 44 px con más separación.
- Subsedes y alternas con tarjeta compacta (foto de 96 px al lado) en `< sm`; sin margen interno en «sedes alternas» en móvil.
- Sin hacer: variar las fotos de relleno (P2).
