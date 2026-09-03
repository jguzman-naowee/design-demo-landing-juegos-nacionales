import type { SelectOption } from "@/components/UX-UI/SelectField";

/**
 * Catálogo de los desplegables del programa deportivo.
 *
 * PROVISIONAL. Está aquí escrito a mano porque todavía no hay fuente: el
 * calendario de esta página es una imagen y no existe un servicio de contenido
 * de programación. Cuando el CMS publique la programación, esto se sustituye por
 * una consulta en `ScheduleView` —igual que `NewsListView` pide sus categorías y
 * autores a `content`— y este fichero desaparece.
 *
 * Los deportes son los de la convocatoria, los mismos que listan los reglamentos
 * (ver `fixtureRegulations` en `content/fixtures`). No se importan de allí a
 * propósito: los fixtures son desechables y un módulo no debe colgar de ellos.
 */
export const SCHEDULE_SPORTS: SelectOption[] = [
  { value: "ajedrez", label: "Ajedrez" },
  { value: "atletismo", label: "Atletismo" },
  { value: "para-atletismo", label: "Para-Atletismo" },
  { value: "baloncesto", label: "Baloncesto" },
  { value: "baloncesto-3x3", label: "Baloncesto 3×3" },
  { value: "boxeo", label: "Boxeo" },
  { value: "ciclismo", label: "Ciclismo" },
  { value: "futbol", label: "Fútbol" },
  { value: "futbol-sala", label: "Fútbol sala" },
  { value: "goalball", label: "Goalball" },
  { value: "judo", label: "Judo" },
  { value: "levantamiento-de-pesas", label: "Levantamiento de pesas" },
  { value: "natacion", label: "Natación" },
  { value: "para-natacion", label: "Para-Natación" },
  { value: "patinaje", label: "Patinaje" },
  { value: "tenis-de-mesa", label: "Tenis de mesa" },
  { value: "voleibol", label: "Voleibol" },
  { value: "voleibol-sentado", label: "Voleibol sentado" },
];

/** Las mismas categorías con las que se agrupan los reglamentos. */
export const SCHEDULE_CATEGORIES: SelectOption[] = [
  { value: "individuales", label: "Deportes individuales" },
  { value: "conjunto", label: "Deportes de conjunto" },
  { value: "para", label: "Para deportes" },
];
