import { existsSync } from "node:fs";
import { join } from "node:path";
import { isUnpublishedAsset } from "@/config/routes";
import type { DocumentFile } from "@/content/types";
import { listEvents, listSports, registrationsOfEvent } from "@/modules/competition/queries";
import { sportPictogram } from "./sportPictograms";
import type { SportEntry } from "./sportsQuery";

export * from "./sportsQuery";

/** Convención: `/instructivos/x.pdf` → `/instructivos/x-modificaciones.pdf`, si está en `public/`. */
const amendmentOf = (manualUrl: string, sportSlug: string) => {
  // Los cinco con modificación: el base es `instructivo-competencia-jdn-2027-<slug>` y ella, `<slug>`.
  const own = `/instructivos/${sportSlug}.pdf`;
  if (manualUrl.includes("instructivo-competencia-jdn-2027-")) return existsSync(join(process.cwd(), "public", own)) ? { url: own } : undefined;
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
        delegationIds: [...new Set(listEvents({ sportId: sport.id }).flatMap((e) => registrationsOfEvent(e.id).map((r) => r.delegationId)))],
        ...(document && {
          manual: {
            url: document.url,
            publishedAt: document.publishedAt,
            locale: document.locale,
            pending: isUnpublishedAsset(document.url),
          },
          amendment: amendmentOf(document.url, sport.id),
        }),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
};
