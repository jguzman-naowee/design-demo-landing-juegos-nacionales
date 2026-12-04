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
 * Contenido del footer, copiado del footer de mindeporte.gov.co: contacto,
 * redes y enlaces legales.
 *
 * El bloque de contacto es el estándar de MinDeporte y no se traduce ni se
 * reescribe por landing. Cuando el CMS gestione la navegación, esto se
 * reemplaza por `content.getNavigation("footer")`.
 */

export const FOOTER_TITLE = "Juegos Deportivos Nacionales";

export interface ContactLine {
  /** Antecede al texto: «Servicio al ciudadano y anticorrupción: 01 8000…». */
  label?: string;
  text: string;
  /** `tel:`, mapa o página del Ministerio. */
  href?: string;
}

export interface ContactBlock {
  title: string;
  lines: ContactLine[];
}

const maps = (address: string) =>
  `https://www.google.com/maps?q=${encodeURIComponent(address)}`;

const SEDE_PRINCIPAL = "Avenida Cra. 68 No. 55-65";
const SEDE_CAR = "Calle 63 No. 59A - 06";
const PQRSD_URL =
  "https://www.mindeporte.gov.co/atencion-y-servicio-a-la-ciudadania/pqrsd-ingrese-y-consulte-sus-peticiones/ingrese-y-consulte-sus-peticiones";

export const CONTACT_BLOCKS: ContactBlock[] = [
  {
    title: "Sede principal y Atención a la Ciudadanía",
    lines: [
      {
        text: `${SEDE_PRINCIPAL}, Bogotá DC, Colombia`,
        href: maps(SEDE_PRINCIPAL),
      },
      { text: "Código postal: 111071" },
    ],
  },
  {
    title: "Sede Centro de Alto Rendimiento",
    lines: [
      { text: `${SEDE_CAR}, Bogotá, Colombia`, href: maps(SEDE_CAR) },
      { text: "Código postal: 111221" },
    ],
  },
  {
    title: "Horario de atención presencial",
    lines: [{ text: "Lunes a Viernes: 8:00 a.m. - 5:00 p.m." }],
  },
  {
    title: "Horario de atención presencial radicación - PQRSD",
    lines: [
      { text: "Lunes a Viernes: 7:30 a.m. - 4:30 p.m." },
      {
        text: `${SEDE_PRINCIPAL}, Bogotá DC, Colombia`,
        href: maps(SEDE_PRINCIPAL),
      },
      { text: "Código postal: 111071" },
      {
        text: "Canales físicos y digitales para radicación PQRSD",
        href: PQRSD_URL,
      },
    ],
  },
  {
    title: "Teléfono conmutador",
    lines: [
      { text: "(601) 437 7030", href: "tel:+576014377030" },
      { text: "(601) 437 7100", href: "tel:+576014377100" },
    ],
  },
  {
    title: "Líneas gratuitas",
    lines: [
      {
        label: "Servicio al ciudadano y anticorrupción",
        text: "01 8000 910 237",
        href: "tel:018000910237",
      },
      {
        label: "Denuncias por Violencias Basadas en Género en el Deporte",
        text: "01 8000 114 060",
        href: "tel:018000114060",
      },
    ],
  },
];

export interface ContactEmail {
  label: string;
  email: string;
}

export const CONTACT_EMAILS: ContactEmail[] = [
  { label: "Correo institucional", email: "contacto@mindeporte.gov.co" },
  {
    label: "Correo notificaciones judiciales",
    email: "notijudiciales@mindeporte.gov.co",
  },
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

// Cuentas de MinDeporte mientras el evento no tenga las suyas.
export const SOCIAL_LINKS: SocialLink[] = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/MinDeporteCol",
    icon: FacebookIcon,
    inAlly: true,
  },
  { name: "X", href: "https://x.com/MinDeporteCol", icon: XIcon, inAlly: true },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@MinisteriodelDeporteColombia",
    icon: YoutubeIcon,
    inAlly: true,
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/@mindeportecol",
    icon: TiktokIcon,
    inAlly: true,
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/mindeportecol",
    icon: LinkedinIcon,
    inAlly: false,
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/MinDeporteCol",
    icon: InstagramIcon,
    inAlly: true,
  },
];

const NORMOGRAMA =
  "https://www.mindeporte.gov.co/transparencia-y-acceso-a-informacion-publica/2-normativa/2-1-normatividad/normatividad-general-y-reglamentaria/normograma";

// Las mismas páginas que enlaza el footer de mindeporte.gov.co.
export const LEGAL_LINKS = [
  {
    labelKey: "footer.legal.policies",
    href: `${NORMOGRAMA}/politicas-de-privacidad-y-condiciones-de-uso`,
  },
  {
    labelKey: "footer.legal.terms",
    href: `${NORMOGRAMA}/politicas-de-privacidad-y-condiciones-de-uso/politica-de-privacidad-y-tratamiento-de-datos-personales`,
  },
] as const;

export const ALLY_URL = "https://olimpicocol.co/";
export const NAOWEE_URL = "https://naowee.com";
export const GOVCO_URL = "https://www.gov.co/";
