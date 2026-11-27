# Ficha de escenario · `/escenarios/[id]`

`src/modules/sedes/views/StageProfileView.tsx`. Auditada con `/escenarios/monteria-estadio`.

Sin desborde en ningún ancho.

## Problemas

### P1 · Miga y título sobre foto sin suficiente contraste

El hero usa la foto del escenario. La miga («Inicio › Sedes › Montería › Estadio Jaraguay»)
cae sobre la parte clara de la foto (cielo y cubierta blanca) y se lee mal a 390. El título
también pisa zona clara. Subir la opacidad del degradado o usar el fondo oscuro de `PageHero`
en la franja de texto.

### P1 · Dirección cortada en el hero

«Comuna 4 · Montería · Avenida Circunvala▮ 20»: la barra de accesibilidad tapa parte de la
dirección. Se resuelve con [transversal §1](00-transversal.md#1-barra-de-accesibilidad).

### P1 · Botones «Cómo llegar» y «Ver sede Montería»

A 390 miden 288 px de ancho en una columna de 350: ni ancho completo ni ancho de contenido,
y dejan un hueco a la derecha justo donde está la barra. A ancho completo en móvil, en línea
desde `sm`.

### P2 · Mucho estado vacío seguido

Programación, Ahora, Accesibilidad, Medallas: cuatro tarjetas vacías de 180–320 px cada una.
En móvil son ~1.200 px de «aún no hay…». Compactar el estado vacío (una línea, sin alto mínimo)
o agrupar las secciones sin datos en una sola nota.

### P2 · «Deportes que alberga»: enlaces de 20 px de alto

6 enlaces `text-sm` de 148 × 20 sin zona ampliada. Hacer la fila entera clicable con `min-h-11`.

### P2 · «0 competencias» en cada deporte

Con datos de demo todas las filas dicen «0 competencias». Ocultar el contador cuando es 0.

## No tocar

- Ícono del tipo de escenario y cuadro de datos 2 × 2.
- Tarjeta de ubicación: dirección, comuna, coordenadas y botón «Cómo llegar».
- «Otros escenarios de Montería» con enlace a la sede.
- Insignia «SEDE PRINCIPAL» con el token `bg-dark-blue-500`.

## ✅ Hecho (27-nov, datos B)

- Velo parejo en el hero para el contraste de la miga y el título; botones «Cómo llegar» y «Ver sede» a ancho completo en `< sm`.
- Estados vacíos compactos en móvil; filas de «Deportes que alberga» con zona de 44 px; «0 competencias» oculto; etiqueta de deporte y «+N» más grandes.
