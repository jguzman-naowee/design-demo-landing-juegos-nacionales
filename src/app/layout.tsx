import type { Metadata } from "next";
import { ViewTransitions } from "next-view-transitions";
import { Mulish } from "next/font/google";
import Script from "next/script";
import {
  A11Y_ROOMY_QUERY,
  A11Y_STORAGE_KEY,
  AccessibilityBar,
} from "@/components/layout/AccessibilityBar";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { siteConfig } from "@/config/site";
import { ETAPA_SCRIPT } from "@/modules/competition/etapa";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import { getLocale } from "@/i18n/server";
import { NavigationProgress } from "@/shared/components/NavigationProgress";
import { Suspense } from "react";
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

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Leer la cookie del idioma hace dinámicas todas las páginas: `cookies()` saca al
  // documento del prerenderizado. Es el precio de cambiar de idioma sin cambiar de
  // URL — la alternativa es el segmento `[locale]`, que conserva el estático a costa
  // de mover todas las rutas.
  const locale = await getLocale();

  return (
    // `ViewTransitions` envuelve el router para que las navegaciones pasen por
    // `document.startViewTransition`. Sin este proveedor, el `Link` de
    // next-view-transitions se comporta como el normal y no hay animación.
    <ViewTransitions>
      {/* El script de abajo escribe atributos en <html> antes de hidratar: es esperado. */}
      <html lang={locale} className={mulish.variable} suppressHydrationWarning>
        {/*
          El `<head>` se declara a mano solo por esto. Un script suelto entre
          `<html>` y `<body>` es marcado inválido, y el navegador lo reubica al
          hidratar: hay que decirle a qué parte del documento pertenece.
        */}
        <head>
          {/*
            Preferencias de accesibilidad aplicadas ANTES de la primera pintura.
            `beforeInteractive` es lo que lo consigue: quien necesita alto contraste
            o texto más grande no puede recibir un parpadeo de la versión normal en
            cada carga, y con un efecto de React llegaría después de pintar.

            Va como script y no resuelto en el servidor porque la preferencia está en
            `localStorage`, que solo existe en el navegador: el servidor no puede
            saber qué le toca a esta persona. Con cookie sí podría, pero leerla
            volvería dinámicas todas las páginas, incluida la portada estática.

            También decide si la barra nace recogida: sin sitio, siempre; con sitio, según
            lo guardado. Va aquí para que no se vea abierta un instante en móvil.

            Falla en silencio a propósito. Si el almacenamiento está bloqueado o el
            JSON quedó corrupto, la página se sirve con sus valores normales y la
            barra sigue funcionando para el resto de la visita.
          */}
          {/* Etapa del evento antes de pintar: el CSS elige qué variante se ve. */}
          <Script id="etapa-evento" strategy="beforeInteractive">
            {ETAPA_SCRIPT}
          </Script>
          <Script id="a11y-preferences" strategy="beforeInteractive">
            {`(()=>{try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(
              A11Y_STORAGE_KEY,
            )})||"{}");var r=document.documentElement;if(typeof p.scale==="number"&&p.scale>0&&p.scale<=2)r.style.setProperty("--text-scale",String(p.scale));if(p.contrast===true)r.dataset.contrast="high";if(!matchMedia(${JSON.stringify(
              A11Y_ROOMY_QUERY,
            )}).matches||p.collapsed===true)r.setAttribute("data-a11y-collapsed","")}catch(e){}})()`}
          </Script>
        </head>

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
            data-site-chrome
            className="sr-only-focusable absolute top-2 left-2 z-50 rounded-md bg-brand-primary px-4 py-2 text-sm font-semibold text-white"
          >
            Saltar al contenido
          </a>
          <LocaleProvider locale={locale}>
            {/* `useSearchParams` exige su propio Suspense para no volver cliente todo el árbol. */}
            <Suspense fallback={null}>
              <NavigationProgress />
            </Suspense>
            <Header />
            <main id="contenido" className="flex-1">
              {children}
            </main>
            <Footer />
            <AccessibilityBar />
          </LocaleProvider>
        </body>
      </html>
    </ViewTransitions>
  );
}
