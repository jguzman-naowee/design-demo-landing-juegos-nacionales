import { existsSync } from "node:fs";
import { join } from "node:path";
import { isUnpublishedAsset } from "@/config/routes";
import type { DocumentFile } from "@/content/types";
import { listEvents, listSports } from "@/modules/competition/queries";
import { competitionIdsWithManual, competitionSportOf } from "./sportLink";
import { sportPictogram } from "./sportPictograms";

/** Una tarjeta de `/deportes`: modalidad con manual, o deporte de la final sin él. */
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

/** Convención: `/instructivos/x.pdf` → `/instructivos/x-modificaciones.pdf`, si está en `public/`. */
const amendmentOf = (manualUrl: string) => {
  const url = manualUrl.replace(/\.pdf$/i, "-modificaciones.pdf");
  return url !== manualUrl && existsSync(join(process.cwd(), "public", url)) ? { url } : undefined;
};

/** Une los manuales con los deportes de la final que no tienen manual (los para). */
export const buildSportEntries = (manuals: DocumentFile[]): SportEntry[] => {
  const withData = (id?: string) => (id && listEvents({ sportId: id }).length > 0 ? id : undefined);
  const sports = listSports();

  const fromManuals = manuals
    .filter((document) => document.sportSlug)
    .map<SportEntry>((document) => {
      const competitionId = competitionSportOf(document.sportSlug);
      return {
        key: document.sportSlug!,
        name: document.sportName ?? document.title,
        kind: document.category?.slug === "conjunto" ? "team" : "individual",
        paralympic: sports.find((sport) => sport.id === competitionId)?.paralympic ?? false,
        pictogram: sportPictogram(document.sportSlug),
        competitionId,
        scheduleId: withData(competitionId),
        manual: {
          url: document.url,
          publishedAt: document.publishedAt,
          locale: document.locale,
          pending: isUnpublishedAsset(document.url),
        },
        amendment: amendmentOf(document.url),
      };
    });

  const covered = competitionIdsWithManual();
  const withoutManual = sports
    .filter((sport) => !covered.has(sport.id))
    .map<SportEntry>((sport) => ({
      key: sport.id,
      name: sport.name,
      kind: sport.kind,
      paralympic: sport.paralympic,
      competitionId: sport.id,
      scheduleId: withData(sport.id),
    }));

  return [...fromManuals, ...withoutManual].sort((a, b) => a.name.localeCompare(b.name, "es"));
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
  if (next.vista !== "deportes") params.set("vista", next.vista);
  if (next.q) params.set("q", next.q);
  if (next.tipo) params.set("tipo", next.tipo);
  if (next.programacion) params.set("programacion", "si");
  if (next.paralimpico) params.set("paralimpico", "si");
  const search = params.toString();
  return search ? `/deportes?${search}` : "/deportes";
};
