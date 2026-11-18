/**
 * Un deportista del directorio.
 *
 * **No vive en `content/`, y es deliberado.** Los deportistas no son contenido
 * editorial: son dato operativo de la suite, con API propia, igual que los
 * escenarios o el medallero. El análisis del CMS Central los deja explícitamente
 * fuera de alcance (§6.4), así que meterlos en `ContentSource` diría que el CMS
 * los administra, y no es cierto ni va a serlo.
 */
export interface Athlete {
  id: string;
  name: string;
  /** Texto tal como se muestra. El catálogo lo define el backend, no la landing. */
  gender: string;
  department: string;
  /** Id de la delegación: la clave para cruzar con medallas y resultados. */
  delegationId: string;
  sport: string;
  /** Id del deporte en el catálogo de `competition`. */
  sportId: string;
  /** Clase funcional. Solo en deportes paralímpicos. */
  classification?: string;
  /** Foto, cuando exista y haya autorización. Sin foto no se inventa una. */
  photoUrl?: string;
}

export interface ListAthletesQuery {
  page?: number;
  limit?: number;
  /** Busca en nombre y documento. La resuelve la fuente, no la UI. */
  search?: string;
  gender?: string;
  department?: string;
  sport?: string;
}
