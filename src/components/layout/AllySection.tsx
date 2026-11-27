import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/UX-UI/Container";
import { getT } from "@/i18n/server";
import { ALLY_URL, SOCIAL_LINKS } from "./footerNavigation";

/**
 * Aliado estratégico (COC), redes y derechos, justo antes del footer de
 * MinDeporte. Lo que no es del estándar del Ministerio vive aquí.
 */
export const AllySection = async () => {
  const t = await getT();
  const networks = SOCIAL_LINKS.filter((link) => link.inAlly);

  return (
    <section aria-labelledby="ally-title" className="pt-8">
      <Container>
        <div className="flex flex-col gap-6 rounded-2xl bg-surface-muted px-5 py-6 md:flex-row md:items-stretch md:justify-between md:gap-12 md:px-12 md:py-8">
          <div className="flex flex-col gap-1">
            <h2
              id="ally-title"
              className="mb-4 text-[13px] leading-5 font-bold tracking-wider text-neutral-600 uppercase"
            >
              {t("footer.ally")}
            </h2>
            <Image
              src="/Media/Logos/colombia-olimpico-color.svg"
              alt={t("footer.logo")}
              width={123}
              height={99}
              className="h-18 w-auto self-start md:h-20"
            />
            <Link
              href={ALLY_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-1 self-start text-[13px] font-semibold text-footer-link hover:underline"
            >
              {t("footer.allyLink")}
              <ArrowUpRight aria-hidden className="size-3" />
              <span className="sr-only">{t("footer.newTab")}</span>
            </Link>
          </div>

          <div className="flex flex-col gap-2 border-t border-dark-blue-100 pt-5 md:items-end md:justify-end md:self-end md:border-0 md:pt-0">
            <h2 className="text-[13px] leading-5 font-bold tracking-wider text-neutral-600 uppercase">
              {t("footer.follow")}
            </h2>
            <ul className="flex flex-wrap gap-2">
              {networks.map(({ name, href, icon: Icon }) => (
                <li key={name}>
                  <Link
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={t("footer.social", { network: name })}
                    className="flex size-11 items-center justify-center rounded-full bg-footer-band text-white hover:opacity-80"
                  >
                    <Icon className="size-5" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
};
