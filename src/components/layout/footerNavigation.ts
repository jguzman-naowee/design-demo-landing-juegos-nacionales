import type { ComponentType, SVGProps } from "react";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedinIcon,
  TiktokIcon,
  XIcon,
  YoutubeIcon,
} from "@/components/UX-UI/icons/social";

/**
 * Contenido del footer: datos de contacto de MinDeporte, redes y enlaces legales.
 *
 * El bloque de contacto es el estándar de MinDeporte y no se traduce ni se
 * reescribe por landing. Cuando el CMS gestione la navegación, esto se
 * reemplaza por `content.getNavigation("footer")`.
 */

export const FOOTER_TITLE = "Juegos Deportivos Nacionales";

export interface ContactBlock {
  title: string;
  lines: string[];
}

export const CONTACT_BLOCKS: ContactBlock[] = [
  {
    title: "Sede principal y Atención a la Ciudadanía",
    lines: ["Avenida Cra. 68 No. 55-65 Bogotá DC, Colombia", "Código postal: 111071"],
  },
  {
    title: "Sede Centro de Alto Rendimiento",
    lines: ["Calle 63 No. 59A - 06, Bogotá, Colombia", "Código postal: 111221"],
  },
  {
    title: "Horario de atención presencial",
    lines: ["Lunes a Viernes no festivos: 8:00 a.m. a 5:00 p.m."],
  },
  {
    title: "Horario de atención presencial radicación - PQRSDF",
    lines: [
      "Dirección CAR: Calle 63 No.59 A 06 Bogotá D.C. Colombia",
      "Código postal: 111071",
      "Teléfono Conmutador: +57 601 437 7030 o +57 601 437 7100",
    ],
  },
  {
    title: "Líneas gratuitas",
    lines: [
      "Servicio al ciudadano y anticorrupción: +01 8000 910 237",
      "Denuncias por Violencias Basadas en Género en el Deporte: +57 01 8000 114 060",
    ],
  },
];

export interface ContactEmail {
  label: string;
  email: string;
}

export const CONTACT_EMAILS: ContactEmail[] = [
  { label: "Correo de contacto", email: "contacto@mindeporte.gov.co" },
  { label: "Notificaciones judiciales", email: "notijudiciales@mindeporte.gov.co" },
  {
    label: "Denuncias por actos de corrupción",
    email: "controlinternodisciplinario@mindeporte.gov.co",
  },
  {
    label: "Denuncias por Violencias Basadas en Género en el Deporte",
    email: "nisilencioniviolencia@mindeporte.gov.co",
  },
];

export interface SocialLink {
  /** Nombre de la red. Es el texto accesible del enlace. */
  name: string;
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** Sale también en «Síguenos», la sección del aliado. */
  inAlly: boolean;
}

// Los `href` en "#" son provisionales: faltan las cuentas oficiales.
export const SOCIAL_LINKS: SocialLink[] = [
  { name: "Facebook", href: "#", icon: FacebookIcon, inAlly: true },
  { name: "X", href: "#", icon: XIcon, inAlly: true },
  { name: "YouTube", href: "#", icon: YoutubeIcon, inAlly: true },
  { name: "TikTok", href: "#", icon: TiktokIcon, inAlly: true },
  { name: "LinkedIn", href: "#", icon: LinkedinIcon, inAlly: false },
  { name: "Instagram", href: "#", icon: InstagramIcon, inAlly: true },
];

// Provisionales hasta tener las páginas legales publicadas.
export const LEGAL_LINKS = [
  { labelKey: "footer.legal.policies", href: "#" },
  { labelKey: "footer.legal.terms", href: "#" },
] as const;

export const ALLY_URL = "https://www.coc.org.co";
export const NAOWEE_URL = "https://naowee.com";
