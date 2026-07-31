import type { ComponentType, SVGProps } from "react";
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
  title: string;
  links: { label: string; href: string }[];
}

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Comité",
    links: [
      { label: "Información general", href: "/comite" },
      { label: "Historia del COC", href: "/comite/historia" },
      { label: "Presidente", href: "/comite/presidente" },
      { label: "Federaciones", href: "/comite/federaciones" },
      { label: "Ciclo Olímpico", href: "/comite/ciclo-olimpico" },
      { label: "Noticias", href: "/noticias" },
    ],
  },
  {
    title: "Olimpismo",
    links: [
      { label: "Educación en valores olímpicos", href: "/olimpismo/educacion" },
      { label: "Academia Olímpica Colombiana", href: "/olimpismo/academia" },
      {
        label: "Comité Pierre de Coubertín",
        href: "/olimpismo/pierre-de-coubertin",
      },
    ],
  },
  {
    title: "Programas",
    links: [
      { label: "Atletas", href: "/programas/atletas" },
      { label: "Equidad de género en el deporte", href: "/programas/equidad" },
      { label: "Sostenibilidad y Legado", href: "/programas/sostenibilidad" },
      { label: "Promoción de valores olímpicos", href: "/programas/valores" },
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
