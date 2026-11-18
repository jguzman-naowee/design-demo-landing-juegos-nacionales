import type { DocumentFile } from "@/content/types";

// Parte pura de `/deportes` (sin `node:fs` ni el modelo): la importa también el navegador.

/** Una tarjeta de `/deportes`: uno de los 52 deportes del catálogo. */
export interface SportEntry {
  key: string;
  name: string;
  kind: "individual" | "team";
  paralympic: boolean;
  /** PNG por slug de manual; sin él se pinta `SportPictogram` con `competitionId`. */
  pictogram?: string;
  /** Solo si el deporte tiene pruebas cargadas: sin datos el enlace abriría vacío. */
  scheduleId?: string;
  /** Id de competencia para el pictograma de respaldo. */
  competitionId?: string;
  manual?: Pick<DocumentFile, "url" | "publishedAt" | "locale"> & { pending: boolean };
  /** PDF de modificaciones junto al manual (`<manual>-modificaciones.pdf`); solo si el archivo existe. */
  amendment?: { url: string };
}

export const SPORT_KINDS = ["individuales", "conjunto"] as const;
export type SportKindParam = (typeof SPORT_KINDS)[number];
export const VIEWS = ["deportes", "manuales"] as const;
export type SportsView = (typeof VIEWS)[number];

export interface SportsQuery {
  q: string;
  tipo?: SportKindParam;
  vista: SportsView;
  programacion: boolean;
  paralimpico: boolean;
}

export type SportsRawParams = Partial<Record<keyof SportsQuery, string | string[]>>;

const one = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value) ?? "";

/** Un valor desconocido se ignora: equivale a no filtrar. */
export const parseSportsQuery = (params: SportsRawParams): SportsQuery => {
  const tipo = one(params.tipo);
  const vista = one(params.vista);
  return {
    q: one(params.q).trim(),
    tipo: (SPORT_KINDS as readonly string[]).includes(tipo) ? (tipo as SportKindParam) : undefined,
    vista: (VIEWS as readonly string[]).includes(vista) ? (vista as SportsView) : "deportes",
    programacion: one(params.programacion) === "si",
    paralimpico: one(params.paralimpico) === "si",
  };
};

const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export const filterSportEntries = (entries: SportEntry[], query: SportsQuery) => {
  const search = normalize(query.q);
  const kind = query.tipo === "conjunto" ? "team" : query.tipo === "individuales" ? "individual" : undefined;
  return entries.filter(
    (entry) =>
      (!search || normalize(entry.name).includes(search)) &&
      (!kind || entry.kind === kind) &&
      (!query.programacion || entry.scheduleId) &&
      (!query.paralimpico || entry.paralympic),
  );
};

/** Query string de `/deportes`; los valores por defecto no viajan en la URL. */
export const sportsHref = (query: SportsQuery, changes: Partial<SportsQuery> = {}) => {
  const next = { ...query, ...changes };
  const params = new URLSearchParams();
  // En la copia de Pages un enlace a `/deportes` pelado no navega tras entrar con
  // parámetros (ver `SportsBrowser`): allí la vista viaja siempre explícita.
  if (next.vista !== "deportes" || process.env.NEXT_PUBLIC_BASE_PATH) params.set("vista", next.vista);
  if (next.q) params.set("q", next.q);
  if (next.tipo) params.set("tipo", next.tipo);
  if (next.programacion) params.set("programacion", "si");
  if (next.paralimpico) params.set("paralimpico", "si");
  const search = params.toString();
  return search ? `/deportes?${search}` : "/deportes";
};
