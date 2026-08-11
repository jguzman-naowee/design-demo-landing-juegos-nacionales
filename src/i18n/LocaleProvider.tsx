"use client";

import { createContext, useContext, type ReactNode } from "react";
import { getTranslations } from "./dictionary";
import { DEFAULT_LOCALE, type Locale } from "./locales";

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

/**
 * Reparte el idioma de la petición a los Client Components.
 *
 * El valor lo pone el layout, que lo ha leído de la cookie en el servidor. Así el
 * HTML ya sale en el idioma correcto: si el cliente lo resolviera por su cuenta al
 * montar, la primera pintura saldría en español y cambiaría a la vista.
 */
export const LocaleProvider = ({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) => <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;

/** Idioma activo, para lo poco que necesita el valor y no el texto. */
export const useLocale = () => useContext(LocaleContext);

/**
 * Función de traducción para Client Components.
 *
 * Es el equivalente de `getT()` a este lado de la frontera: allí el idioma se lee de
 * la cookie, aquí del contexto. Cada componente la llama por su cuenta —también los
 * subcomponentes del mismo archivo—, porque es un hook y no se puede pasar por
 * variable de módulo.
 */
export const useT = () => getTranslations(useContext(LocaleContext));
