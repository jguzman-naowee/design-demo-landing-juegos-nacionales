import type { Paginated } from "@/content/services/contentSource";
import { ATHLETES } from "../fixtures";
import type { Athlete, ListAthletesQuery } from "../types";

/**
 * Fuente del directorio de deportistas.
 *
 * Hoy resuelve sobre fixtures. Mañana es una llamada a la API pública de la
 * suite —el mismo sitio del que salen escenarios y medallero—, y la firma de
 * estas funciones no cambia: la vista ya trata el resultado como paginado y
 * filtrado en servidor, no como un array que se recorta en el cliente.
 *
 * Eso último importa. La tabla equivalente de `landing-web-suid` filtra y pagina
 * en el navegador sobre el array completo, y funciona porque el array está en el
 * bundle. Con veinte mil deportistas eso no se sostiene, así que aquí el
 * contrato es el que va a servir de verdad desde el primer día.
 */

/** Minúsculas y sin tildes: buscar "bogota" tiene que encontrar "Bogotá". */
const normalize = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

/** Opciones de un desplegable, ordenadas y sin repetir. */
const distinct = (values: string[]): string[] =>
  [...new Set(values)].sort((a, b) => a.localeCompare(b, "es"));

export const listSports = async (): Promise<string[]> =>
  distinct(ATHLETES.map((athlete) => athlete.sport));

export const listDepartments = async (): Promise<string[]> =>
  distinct(ATHLETES.map((athlete) => athlete.department));

export const listGenders = async (): Promise<string[]> =>
  distinct(ATHLETES.map((athlete) => athlete.gender));

export const listAthletes = async (
  query: ListAthletesQuery = {},
): Promise<Paginated<Athlete>> => {
  const { page = 1, limit = 10, search, gender, department, sport } = query;

  const term = search ? normalize(search) : "";
  const matches = ATHLETES.filter(
    (athlete) =>
      (!term || normalize(athlete.name).includes(term)) &&
      (!gender || athlete.gender === gender) &&
      (!department || athlete.department === department) &&
      (!sport || athlete.sport === sport),
  );

  const totalPages = Math.max(1, Math.ceil(matches.length / limit));
  // Pedir la página 9 de 3 devuelve la última, no una vacía: el número puede
  // venir de una URL compartida cuando el listado tenía otro tamaño.
  const safePage = Math.min(Math.max(page, 1), totalPages);
  const start = (safePage - 1) * limit;

  return {
    items: matches.slice(start, start + limit),
    total: matches.length,
    page: safePage,
    limit,
    totalPages: matches.length ? totalPages : 0,
  };
};
