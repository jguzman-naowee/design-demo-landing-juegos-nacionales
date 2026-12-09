import type { RouteId } from "@/config/routes";
import type { TranslationKey } from "@/i18n/dictionary";

type Translate = (key: TranslationKey) => string;
type Piece = "titulo" | "deportes" | "subtitulo";

/** `sin-contenido` conserva el arte original; las demás etapas traen su propio arte con el mismo estilo. */
export const HERO_ETAPAS = [
  { etapa: "antes", key: "antes", to: "sports" },
  { etapa: "en-juego", key: "live", to: "scheduleResults" },
  { etapa: "despues", key: "after", to: "medals" },
] as const satisfies readonly { etapa: string; key: string; to: RouteId }[];

export type HeroEtapaAlts = Record<(typeof HERO_ETAPAS)[number]["etapa"], Record<Piece, string>>;

/** El texto va dentro de la imagen: estas descripciones son lo que leen los lectores de pantalla. */
export const buildHeroAlts = (t: Translate): HeroEtapaAlts => {
  const text = (key: string, part: "title" | "accent" | "subtitle") => t(`home.hero.${key}.${part}` as TranslationKey);
  const entries = HERO_ETAPAS.map(({ etapa, key }) => [
    etapa,
    {
      titulo: text(key, "title"),
      deportes: text(key, "accent"),
      subtitulo: `${text(key, "subtitle")}. ${t("home.hero.venue")}`,
    },
  ]);
  return Object.fromEntries(entries) as HeroEtapaAlts;
};
