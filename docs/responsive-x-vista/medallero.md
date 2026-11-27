# Medallero · `/medallero`

`src/modules/medallero/` — `MedalleroView`, `MedalPodium`, `MedalTable`, `MedalIcon`, `CountUp`.

Sin desborde del documento, pero el podio se rompe por dentro.

## Problemas

### P0 · Podio: los tres puestos se pisan en móvil

**✅ Hecho (27-nov):** lista vertical 1.º, 2.º, 3.º por debajo de `sm`; escalonado desde `sm`; el DOM va en orden de lectura 1.º-2.º-3.º.

A 320–390 las tres columnas no caben:

- «Casanare» queda cortado por la izquierda y su bandera encima del texto (320).
- «Antioquia» choca con la bandera y el nombre de «Norte de Santander» («Antioqui▮»).
- Las píldoras de medallas (oro/plata/bronce) se solapan entre columnas: se ve «3 0 (» y «2 3 0».
- El tercer puesto queda debajo de la barra de accesibilidad.
- Con texto al 125 % empeora: «Norte de Sa…» sale del viewport.

**Plan**

1. Móvil (< `sm`): lista vertical 1.º, 2.º, 3.º con medalla a la izquierda y datos a la derecha.
   Mantener el podio escalonado desde `sm`.
2. Si se quiere conservar el podio en móvil: `min-w-0` en cada columna, nombre con
   `text-balance` y salto de línea permitido, y píldoras de medallas apiladas bajo el nombre,
   no en fila.
3. Nombres largos («San Andrés y Providencia», «Federación Deportiva Militar») como casos de
   prueba obligatorios.

### P1 · Cabecera de la tabla cortada a 320

**✅ Hecho (27-nov):** el total usa las tres medallas como ícono por debajo de `sm`.

«TOTAL» se ve «TOTA». La columna del desplegable se queda sin ancho. Reducir padding horizontal
de las celdas en `< sm` o usar el ícono de total que ya se usa a 768.

### P1 · Insignias y siglas de 11 px

**✅ Hecho (27-nov):** siglas de la bandera a 12 px (`text-xs`).

33 textos a 11 px: siglas de delegación sobre la bandera («CAS») y cabeceras. Las siglas son
identificación, no adorno: 12 px mínimo.

### P1 · Botón de desplegar de 36 px

**✅ Hecho (27-nov):** `size-11`.

`button.size-9` por fila («Ver las medallas de … por deporte»). Subir a `size-11`, o hacer que
toda la fila sea el disparador.

### P2 · Hueco tras la tabla

**✅ Hecho (27-nov):** `pb-12` en móvil.

Entre el final de la tabla y «Aliado estratégico» hay ~150 px vacíos en móvil.

### P2 · Tarjeta «Bronce» a 320

**✅ Hecho (27-nov):** medalla de 40 px y `gap-2` por debajo de `sm`.

El rótulo «BRONCE» toca el de «TOTAL» de la tarjeta vecina. `gap` o `min-w-0`.

## Variantes que faltan

- Podio vertical para móvil (ver P0).
- Tablet: la tabla a 768 es la de escritorio con columnas de 60 px muy separadas; funciona.

## No tocar

- **Tabla en móvil:** bandera encima del nombre, tres columnas de medallas estrechas, total y
  desplegable. Cabe a 360–390 sin scroll horizontal. Buen ejemplo de tabla que sí se adaptó.
- Fila desplegada (detalle por deporte): sangría con borde verde, nombres largos parten con guion.
- Resumen 2 × 2 (oro, plata, bronce, total).
- Fila «Delegación: Todas» + «Expandir todo» en una línea.
- Cabecera pegada de la tabla.
