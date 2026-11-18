import type { ComponentType, SVGProps } from "react";
import type { RouteId } from "@/config/routes";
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
  /** Rutas del registro (`config/routes`): el pie no escribe `href` propios. */
  links: RouteId[];
}

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    titleKey: "footer.col.committee",
    links: [
      "committee",
      "committeeHistory",
      "committeePresident",
      "committeeFederations",
      "committeeCycle",
      "news",
    ],
  },
  {
    titleKey: "footer.col.olympism",
    links: ["olympismEducation", "olympismAcademy", "olympismCoubertin"],
  },
  {
    titleKey: "footer.col.programmes",
    links: ["programmesAthletes", "programmesEquity", "programmesSustainability", "programmesValues"],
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
