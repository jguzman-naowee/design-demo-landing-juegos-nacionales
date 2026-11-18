/**
 * Bloqueo del scroll de fondo, compartido por todo lo que se abre encima de la
 * página.
 *
 * Existe porque el patrón evidente —cada componente guarda el `overflow` que
 * había, lo pone en `hidden` y lo restaura al cerrar— se rompe en cuanto dos
 * capas se solapan. Con el menú móvil abierto, tocar una miniatura de la galería
 * cierra el menú y abre el visor casi a la vez: al limpiar, el menú devuelve el
 * `overflow` que había *antes de él*, es decir vacío, y la página vuelve a
 * desplazarse con el visor todavía en pantalla.
 *
 * Aquí el estado vive en un solo sitio y se cuentan los interesados: el bloqueo
 * se aplica con el primero y se deshace con el último, así que el orden en que
 * abren y cierran deja de importar.
 *
 * Solo cliente: toca `document`.
 */

/** Cuántas capas quieren el fondo quieto ahora mismo. */
let holders = 0;

/** Deshace el bloqueo activo. Nulo mientras no hay ninguno. */
let release: (() => void) | null = null;

const apply = () => {
  const { body } = document;
  const offset = window.scrollY;
  const previous = {
    overflow: body.style.overflow,
    position: body.style.position,
    top: body.style.top,
    width: body.style.width,
    paddingRight: body.style.paddingRight,
  };
  // Ancho de la barra de scroll, que desaparece al bloquear: sin compensarlo, la
  // página se ensancha esos píxeles y todo se corre de golpe al abrir la capa.
  const scrollbar = window.innerWidth - document.documentElement.clientWidth;

  // No basta `overflow: hidden`: WebKit lo ignora para el desplazamiento táctil.
  // Lo que sí lo detiene es sacar el documento del flujo, porque entonces no hay
  // nada que desplazar. El fondo saltaría al principio, así que se sube lo que
  // estuviera desplazado; y el ancho se fija porque un `body` en `fixed` se
  // encoge a su contenido y el fondo cambiaría de forma bajo la capa abierta.
  body.style.overflow = "hidden";
  body.style.position = "fixed";
  body.style.top = `-${offset}px`;
  body.style.width = "100%";
  if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;

  return () => {
    body.style.overflow = previous.overflow;
    body.style.position = previous.position;
    body.style.top = previous.top;
    body.style.width = previous.width;
    body.style.paddingRight = previous.paddingRight;
    // `html` lleva `scroll-behavior: smooth`, que aquí animaría la vuelta a la
    // posición y se vería como un salto largo al cerrar.
    window.scrollTo({ top: offset, behavior: "instant" });
  };
};

/**
 * Pide que el fondo se quede quieto y devuelve la función que lo suelta.
 *
 * Pensado para el retorno de un `useEffect`. Soltar dos veces no descuenta dos
 * veces: cada permiso vale por uno, o un doble desmontaje liberaría el bloqueo
 * de otra capa que sigue abierta.
 */
export const lockBodyScroll = () => {
  holders += 1;
  if (holders === 1) release = apply();

  let released = false;

  return () => {
    if (released) return;
    released = true;

    holders -= 1;
    if (holders === 0 && release) {
      release();
      release = null;
    }
  };
};
