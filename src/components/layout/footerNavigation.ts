import type { ComponentType, SVGProps } from "react";
import type { TranslationKey } from "@/i18n/dictionary";
import {
  FacebookIcon,
  InstagramIcon,
  TiktokIcon,
  XIcon,
  YoutubeIcon,
} from "@/components/UX-UI/icons/social";

/**
 * Contenido del footer. Enlaces institucionales y redes.
 *
 * Separado del componente para que añadir una columna o una red sea editar
 * datos, no marcado. Cuando el CMS gestione la navegación, esto se reemplaza por
 * `content.getNavigation("footer")` y el componente no cambia.
 */

export interface FooterColumn {
  /** Claves del diccionario, no el texto: los rótulos se traducen al pintarlos. */
  titleKey: TranslationKey;
  links: { labelKey: TranslationKey; href: string }[];
}

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    titleKey: "footer.col.committee",
    links: [
      { labelKey: "footer.committee.general", href: "/comite" },
      { labelKey: "footer.committee.history", href: "/comite/historia" },
      { labelKey: "footer.committee.president", href: "/comite/presidente" },
      { labelKey: "footer.committee.federations", href: "/comite/federaciones" },
      { labelKey: "footer.committee.cycle", href: "/comite/ciclo-olimpico" },
      { labelKey: "nav.news", href: "/noticias" },
    ],
  },
  {
    titleKey: "footer.col.olympism",
    links: [
      { labelKey: "footer.olympism.education", href: "/olimpismo/educacion" },
      { labelKey: "footer.olympism.academy", href: "/olimpismo/academia" },
      {
        labelKey: "footer.olympism.coubertin",
        href: "/olimpismo/pierre-de-coubertin",
      },
    ],
  },
  {
    titleKey: "footer.col.programmes",
    links: [
      { labelKey: "footer.programmes.athletes", href: "/programas/atletas" },
      { labelKey: "footer.programmes.equity", href: "/programas/equidad" },
      { labelKey: "footer.programmes.sustainability", href: "/programas/sostenibilidad" },
      { labelKey: "footer.programmes.values", href: "/programas/valores" },
    ],
  },
];

export interface SocialLink {
  /** Nombre de la red. Es el texto accesible del enlace. */
  name: string;
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

export const SOCIAL_LINKS: SocialLink[] = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/olimpicocol",
    icon: InstagramIcon,
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/olimpicocol",
    icon: FacebookIcon,
  },
  { name: "X", href: "https://x.com/olimpicocol", icon: XIcon },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@olimpicocol",
    icon: YoutubeIcon,
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/@olimpicocol",
    icon: TiktokIcon,
  },
];
