"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useLocale, useT } from "@/i18n/LocaleProvider";
import { LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE } from "@/i18n/cookie";

/**
 * El icono anuncia el idioma AL QUE se va, no el actual: es la convención en
 * conmutadores de un solo botón, donde lo que se ofrece es el cambio.
 */
const ICON = {
  es: "/Media/Logos/english-language-square.svg",
  en: "/Media/Logos/spanish-language-square.svg",
} as const;

/**
 * Conmutador de idioma.
 *
 * Escribe el idioma en una cookie y pide al router que rehaga la página. No basta
 * con cambiar un estado de cliente: el texto lo renderiza el servidor, así que hasta
 * que no vuelve a pedirse el documento no hay nada traducido. `router.refresh()`
 * rehace la petición conservando el scroll y el estado del cliente.
 *
 * La cookie se escribe aquí y no en una Server Action por lo mismo que en
 * `i18n/server.ts`: es un dato del navegador que tiene que viajar en la siguiente
 * petición, y `document.cookie` ya lo garantiza sin una ida y vuelta extra.
 *
 * `SameSite=Lax` porque solo tiene que acompañar a la navegación normal, y sin
 * `Secure` para que funcione en local por HTTP; en producción la sirve HTTPS y el
 * navegador la trata igual.
 */
export const LocaleSwitch = () => {
  const locale = useLocale();
  const router = useRouter();
  const t = useT();

  const target = locale === "es" ? "en" : "es";
  const label = target === "en" ? t("header.switchToEn") : t("header.switchToEs");

  return (
    <button
      type="button"
      lang={target}
      aria-label={label}
      title={label}
      onClick={() => {
        document.cookie = `${LOCALE_COOKIE}=${target}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; SameSite=Lax`;
        router.refresh();
      }}
      className="flex size-12 cursor-pointer items-center justify-center rounded-control bg-glass-default text-white backdrop-blur-[8px] transition-colors duration-150 hover:bg-glass-default/60"
    >
      <Image
        src={ICON[locale]}
        alt=""
        aria-hidden
        width={24}
        height={24}
        className="size-6"
      />
    </button>
  );
};
