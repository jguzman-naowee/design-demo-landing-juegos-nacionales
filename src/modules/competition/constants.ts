// Fuera de `fixtures.ts` para que el navegador las importe sin arrastrar el modelo de ejemplo.
// Corte de la foto: lo anterior al día 4 terminó, el día 4 está en juego.
export const CURRENT_DAY = 4;
export const FINAL_DAYS = 6;
// Estimada: el Ministerio aún no confirma la inauguración (se presume noviembre de 2027).
export const FINAL_START_DATE = "2027-11-01";

// «Hoy» de la demo: el día de la final en juego. Los cierres de inscripción anteriores ya pasaron.
const start = new Date(`${FINAL_START_DATE}T12:00:00-05:00`);
start.setDate(start.getDate() + CURRENT_DAY - 1);
export const DEMO_TODAY = start;

// Datos de ejemplo: la delegación que gana buena parte, para que el medallero de la
// demo tenga un líder claro. No es una regla de la competencia.
export const FAVORITE_DELEGATION = "antioquia";
