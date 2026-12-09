import type { RouteId } from "@/config/routes";
import type { TranslationKey } from "@/i18n/dictionary";

type Translate = (key: TranslationKey) => string;
type Piece = "titulo" | "deportes" | "subtitulo";

/** `sin-contenido` conserva el arte original; las demás etapas traen su propio arte con el mismo estilo. */
// `subtituloAncho`: ancho en px del arte cuando la tarjeta se ensancha para que el subtítulo no haga salto (DC-323).
export const HERO_ETAPAS = [
  { etapa: "antes", key: "antes", to: "sports", subtituloAncho: 1150 },
  { etapa: "en-juego", key: "live", to: "scheduleResults", subtituloAncho: 1364 },
  { etapa: "despues", key: "after", to: "medals", subtituloAncho: 1408 },
] as const satisfies readonly { etapa: string; key: string; to: RouteId; subtituloAncho: number }[];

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
