import type { Metadata } from "next";
import { ViewTransitions } from "next-view-transitions";
import { Mulish } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { siteConfig } from "@/config/site";
import { DEFAULT_LOCALE } from "@/i18n/locales";
import "./globals.css";

/**
 * Una sola familia para todo. `next/font` la autoaloja: sin request a Google en
 * runtime y sin salto de layout (`display: swap` + fallback métrico).
 */
const mulish = Mulish({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-body",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.shortName}`,
  },
  description: siteConfig.description,
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // `ViewTransitions` envuelve el router para que las navegaciones pasen por
    // `document.startViewTransition`. Sin este proveedor, el `Link` de
    // next-view-transitions se comporta como el normal y no hay animación.
    <ViewTransitions>
      <html lang={DEFAULT_LOCALE} className={mulish.variable}>
        {/*
        suppressHydrationWarning solo aquí, en <body>: las extensiones del
        navegador (ColorZilla, gestores de contraseñas, Grammarly) inyectan
        atributos en <body> antes de que React hidrate, y eso produce un
        mismatch que no viene de nuestro código y que no podemos evitar.
        No se propaga a los hijos — un mismatch real dentro del árbol se sigue
        reportando.
      */}
        <body
          suppressHydrationWarning
          className="flex min-h-dvh flex-col font-sans"
        >
          {/*
          Salto al contenido. Vive en el layout, no en el header: es el primer
          elemento tabulable del documento y debe seguir existiendo mientras el
          chrome del sitio se rediseña.
        */}
          <a
            href="#contenido"
            className="sr-only-focusable absolute top-2 left-2 z-50 rounded-md bg-brand-primary px-4 py-2 text-sm font-semibold text-white"
          >
            Saltar al contenido
          </a>
          <Header />
          <main id="contenido" className="flex-1">
            {children}
          </main>
          <Footer />
        </body>
      </html>
    </ViewTransitions>
  );
}
