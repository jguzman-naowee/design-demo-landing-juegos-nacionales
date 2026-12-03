import { ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/UX-UI/Container";
import { getT } from "@/i18n/server";
import { AllySection } from "./AllySection";
import {
  CONTACT_BLOCKS,
  CONTACT_EMAILS,
  type ContactLine,
  FOOTER_TITLE,
  GOVCO_URL,
  LEGAL_LINKS,
  NAOWEE_URL,
  SOCIAL_LINKS,
} from "./footerNavigation";

/**
 * Footer estándar de MinDeporte: tarjeta que sobresale de la banda índigo y
 * franja GOV.CO. Solo cambian el título y el segundo logo.
 *
 * `mt-4` mantiene el aire que otras vistas compensan con `-mb-4`.
 */
export const Footer = async () => {
  const t = await getT();

  return (
    <div className="mt-4" data-site-chrome>
      <AllySection />

      <footer>
        {/* El degradado duro hace que la tarjeta nazca sobre el blanco y caiga en la banda. */}
        <div className="bg-[linear-gradient(to_bottom,#fff_0,#fff_48px,var(--color-footer-band)_48px)] pb-10 md:bg-[linear-gradient(to_bottom,#fff_0,#fff_80px,var(--color-footer-band)_80px)] md:pb-18">
          <Container className="pt-6 md:pt-12">
            <div className="flex flex-col gap-10 rounded-2xl bg-[#fdfdfd] p-5 text-neutral-900 shadow-[0_8px_32px_rgba(24,30,71,0.18)] md:p-14">
              <div className="flex flex-col-reverse gap-10 md:flex-row md:items-start md:justify-between">
                <div className="flex min-w-0 flex-col gap-6 md:flex-1">
                  <h2 className="text-2xl leading-8 font-bold text-blue-900 md:text-[32px] md:leading-10">
                    {FOOTER_TITLE}
                  </h2>
                  {/* En móvil el contacto va plegado: eran 1.150 px del pie (resp-footer-largo). */}
                  <details className="group md:hidden">
                    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-control border border-border-field bg-surface px-3 text-base font-semibold [&::-webkit-details-marker]:hidden">
                      {t("footer.contactToggle")}
                      <ChevronDown aria-hidden className="size-5 transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="mt-4">
                      <ContactList t={t} />
                    </div>
                  </details>
                  <div className="hidden md:block">
                    <ContactList t={t} />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-3 md:shrink-0 md:flex-nowrap md:gap-6">
                  <Image
                    src="/Media/Logos/deporte-ministerio.svg"
                    alt="Ministerio del Deporte"
                    width={116}
                    height={96}
                    className="h-16 w-auto md:h-24"
                  />
                  <span aria-hidden className="h-14 w-px bg-dark-blue-100 md:h-22" />
                  <Image
                    src="/Media/Logos/Juegos-deportivos-nacionales-paranacionales.png"
                    alt={t("footer.eventLogo")}
                    width={161}
                    height={81}
                    className="h-16 w-auto md:h-24"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-8">
                <ul className="grid grid-cols-2 gap-x-3 md:flex md:flex-wrap md:gap-x-5">
                  {SOCIAL_LINKS.map(({ name, href, icon: Icon }) => (
                    <li key={name}>
                      <Link
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={t("footer.social", { network: name })}
                        className="inline-flex min-h-11 items-center gap-2 text-[15px] text-footer-link hover:underline"
                      >
                        <span className="flex size-7 items-center justify-center rounded-md bg-dark-blue-500 text-white">
                          <Icon className="size-4" />
                        </span>
                        {name}
                      </Link>
                    </li>
                  ))}
                </ul>

                <nav
                  aria-label={t("footer.legal.label")}
                  className="flex flex-col md:flex-row md:gap-6"
                >
                  {LEGAL_LINKS.map(({ labelKey, href }) => (
                    <Link
                      key={labelKey}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-11 items-center text-[15px] text-footer-link uppercase hover:underline"
                    >
                      {t(labelKey)}
                      <span className="sr-only">{t("footer.newTab")}</span>
                    </Link>
                  ))}
                </nav>
              </div>
            </div>
          </Container>
        </div>

        <div className="bg-dark-blue-500">
          <Container className="flex h-14 items-center justify-between gap-3 md:h-16 md:gap-6">
            <Link href={GOVCO_URL} target="_blank" rel="noreferrer" className="shrink-0">
              <Image
                src="/Media/Logos/gov-co.png"
                alt="GOV.CO"
                width={208}
                height={64}
                className="h-8 w-auto md:h-9"
              />
              <span className="sr-only">{t("footer.newTab")}</span>
            </Link>
            <p className="text-right text-sm leading-5 text-white md:text-[15px] md:leading-6">
              {t("footer.madeWith")}{" "}
              <Link href={NAOWEE_URL} target="_blank" rel="noreferrer" className="underline">
                Naowee
                <span className="sr-only">{t("footer.newTab")}</span>
              </Link>
            </p>
          </Container>
        </div>
      </footer>
    </div>
  );
};

type Translate = Awaited<ReturnType<typeof getT>>;

const ContactList = ({ t }: { t: Translate }) => (
  <div className="flex flex-col gap-4 text-[15px] leading-6 md:text-base">
                    {CONTACT_BLOCKS.map((block) => (
                      <p key={block.title} className="flex flex-col">
                        <strong>{block.title}</strong>
                        {block.lines.map((line) => (
                          <ContactLineItem
                            key={line.text}
                            line={line}
                            newTab={t("footer.newTab")}
                          />
                        ))}
                      </p>
                    ))}
                    {CONTACT_EMAILS.map(({ label, email }) => (
                      <p key={email} className="flex flex-col md:block">
                        <strong>{label}:</strong>{" "}
                        <a
                          href={`mailto:${email}`}
                          className="inline-block py-2.5 break-words text-footer-link hover:text-blue-900 hover:underline"
                        >
                          {email}
                        </a>
                      </p>
                    ))}
                  </div>
);

const ContactLineItem = ({ line, newTab }: { line: ContactLine; newTab: string }) => {
  const external = line.href?.startsWith("http") ?? false;

  return (
    <span>
      {line.label && <>{line.label}: </>}
      {line.href ? (
        <a
          href={line.href}
          {...(external && { target: "_blank", rel: "noreferrer" })}
          className="break-words text-footer-link hover:text-blue-900 hover:underline"
        >
          {line.text}
          {external && <span className="sr-only">{newTab}</span>}
        </a>
      ) : (
        line.text
      )}
    </span>
  );
};
