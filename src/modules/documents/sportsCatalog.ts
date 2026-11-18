import { existsSync } from "node:fs";
import { join } from "node:path";
import { isUnpublishedAsset } from "@/config/routes";
import type { DocumentFile } from "@/content/types";
import { listEvents, listSports } from "@/modules/competition/queries";
import { sportPictogram } from "./sportPictograms";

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

/** Convención: `/instructivos/x.pdf` → `/instructivos/x-modificaciones.pdf`, si está en `public/`. */
const amendmentOf = (manualUrl: string) => {
  const url = manualUrl.replace(/\.pdf$/i, "-modificaciones.pdf");
  return url !== manualUrl && existsSync(join(process.cwd(), "public", url)) ? { url } : undefined;
};

/** Los 52 deportes del catálogo, cada uno con su manual (por `sportSlug`) y su programación si la hay. */
export const buildSportEntries = (manuals: DocumentFile[]): SportEntry[] => {
  const manualBySport = new Map(manuals.filter((d) => d.sportSlug).map((d) => [d.sportSlug!, d]));

  return listSports()
    .map<SportEntry>((sport) => {
      const document = manualBySport.get(sport.id);
      return {
        key: sport.id,
        name: sport.name,
        kind: sport.kind,
        paralympic: sport.paralympic,
        pictogram: sportPictogram(sport.id),
        competitionId: sport.id,
        scheduleId: listEvents({ sportId: sport.id }).length > 0 ? sport.id : undefined,
        ...(document && {
          manual: {
            url: document.url,
            publishedAt: document.publishedAt,
            locale: document.locale,
            pending: isUnpublishedAsset(document.url),
          },
          amendment: amendmentOf(document.url),
        }),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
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
