# Deportistas · `/deportistas`

`src/modules/deportistas/` — `DeportistasView`, `AthletesBrowser`.

Sin desborde en ningún ancho.

## Problemas

### P1 · Tablet (768): la tabla de escritorio no cabe

**✅ Hecho (27-nov):** lista de tarjetas hasta `lg`; tabla desde `lg`.

A 768 se pinta la tabla de 6 columnas en 590 px útiles:

- Nombres en 3 líneas («Adriana / Acosta / Ramírez»).
- «San Andrés y Providencia» en 3 líneas; «Cundinamarca» choca con el pictograma del deporte.
- Filas de 70 px de alto: se ven 11 por pantalla contra 16 a 1024.

**Plan:** mantener la lista de tarjetas móvil hasta `lg`, o a `md` quitar la columna «Sexo»
(ya la da el ícono de la primera columna) y fundir delegación + deporte en una celda.

### P1 · Filtros

**✅ Hecho (27-nov):** `FilterSheet` por debajo de `lg`, fila de 5 desde `lg`.

- Móvil: buscador + 4 selects + botón de limpiar apilados (~330 px). El primer deportista
  aparece a 870 px del inicio.
- 768 y 1024: grilla de 2 columnas con 5 controles, la última fila coja (un select y el botón
  de limpiar solos).
- La barra de accesibilidad tapa el final del buscador y del select «Deporte».

**Plan:** hoja de filtros por debajo de `lg` dejando solo el buscador visible; a `lg`, una fila
de 5 (`grid-cols-[2fr_repeat(4,1fr)_auto]`).

### P1 · Solo la flecha lleva al perfil

**✅ Hecho (27-nov):** toda la fila-tarjeta es el enlace; en la tabla el enlace sube a 44 px.

En móvil cada fila tiene un botón redondo de 32 × 32 («Ver perfil de …») y el nombre no es
enlace. Hacer que toda la fila sea el enlace (`::after` que cubra la tarjeta) o subir el botón
a 44 px.

### P1 · Paginación

**✅ Hecho (27-nov):** flechas y campo de 44 px; el campo ya tenía `inputMode="numeric"`.

«Página [1] de 87» con flechas pequeñas y sin salto a primera/última. Verificar tamaño táctil
de las flechas (se ven < 44 px) y que el campo numérico abra teclado numérico (`inputmode`).

### P2 · Cabecera de tabla residual en móvil

**✅ Hecho (27-nov):** la tabla (y su cabecera) solo existe desde `lg`.

En la lista móvil queda una cabecera con «NOMBRE» y una segunda celda vacía. O se quita en
móvil o se rotula.

### P2 · Contador «2.170 deportistas»

A 1024 la barra de accesibilidad corta la palabra «deportistas». Se resuelve con transversal §1.

## No tocar

- **Lista móvil:** ícono, nombre y «delegación · deporte» en dos líneas. Legible a 320.
- **Tabla a 1024+:** columnas con bandera y pictograma, «Ver perfil» a la derecha.
- Cabecera de tabla pegada.
- El contador grande en el hero: en móvil baja debajo de la bajada, en `md+` va a la derecha.
