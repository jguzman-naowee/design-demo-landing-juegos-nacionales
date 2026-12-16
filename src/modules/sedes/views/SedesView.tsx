import Image from "next/image";
import { Container } from "@/components/UX-UI/Container";
import { crumb, ROUTES } from "@/config/routes";
import { getT } from "@/i18n/server";
import { MOSTRAR } from "@/config/pendientes";
import { EmptyState } from "@/shared/components/EmptyState";
import { PageHero } from "@/shared/components/PageHero";
import { SedeCard } from "../components/SedeCard";
import { VENUE_LEVELS, VENUES, type Venue, type VenueLevel } from "../data";

const GRID: Record<VenueLevel | "todas", string> = {
  todas: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
  principal: "grid-cols-1 lg:grid-cols-2",
  subsede: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
  alterna: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
};

/**
 * Sedes de los Juegos, por jerarquía: principales, subsedes y alternas, cada una
 * con su tarjeta y un resumen en píldoras que salta a su sección. Cada tarjeta
 * lleva a la ficha de la sede (`/sedes/[slug]`).
 */
export const SedesView = async () => {
  const t = await getT();
  const title = t(ROUTES.venues.labelKey);
  // Sin nivel en el backend: un solo grupo, sin píldoras ni títulos por jerarquía.
  const groups: { level: VenueLevel | "todas"; sedes: Venue[] }[] = MOSTRAR.venueLevel
    ? VENUE_LEVELS.map((level) => ({
        level,
        sedes: VENUES.filter((venue) => venue.level === level),
      })).filter((group) => group.sedes.length > 0)
    : [{ level: "todas", sedes: VENUES }];

  return (
    <>
      <PageHero
        crumbs={[crumb(t, "home", "nav.home"), { label: title }]}
        title={title}
        description={t("venues.body")}
      />

      <Container className="flex flex-col gap-14 pb-20">
        {groups.length === 0 ? (
          <EmptyState message={t("venues.empty")} className="mt-10" />
        ) : (
          <>
            {/* Apiladas en móvil: en fila la segunda quedaba cortada y la tercera sola en otra línea. */}
            {MOSTRAR.venueLevel && <ul className="mt-9 -mb-6 grid list-none grid-cols-1 gap-3 sm:flex sm:flex-wrap sm:justify-center">
              {groups.map(({ level, sedes }) => (
                <li key={level}>
                  <a
                    href={`#sedes-${level}`}
                    className="flex min-h-14 items-center justify-center gap-3 rounded-full border border-border-soft bg-surface px-5 py-2 text-neutral-900 shadow-[0_8px_22px_rgba(24,30,71,0.14)]"
                  >
                    <span className="text-[22px] font-black text-ink">{sedes.length}</span>
                    <span className="text-[15px] font-semibold">{t(`venues.level.${level as VenueLevel}`)}</span>
                  </a>
                </li>
              ))}
            </ul>}

            {groups.map(({ level, sedes }) => (
              <section
                key={level}
                id={`sedes-${level}`}
                aria-label={level === "todas" ? title : undefined}
                aria-labelledby={level === "todas" ? undefined : `sedes-${level}-title`}
                className={
                  level === "alterna"
                    ? "relative flex scroll-mt-24 flex-col gap-5 overflow-hidden sm:rounded-[28px] sm:border sm:border-border-soft sm:bg-surface-soft sm:p-6 md:p-9"
                    : "flex scroll-mt-24 flex-col gap-5"
                }
              >
                {level === "alterna" && (
                  // Naki de fondo, suavizado: decorativo y detrás del contenido.
                  <Image
                    src="/images/naki/arco.webp"
                    alt=""
                    width={900}
                    height={900}
                    className="pointer-events-none absolute -right-8 -bottom-10 w-72 opacity-[0.1] select-none md:w-96"
                  />
                )}
                {level !== "todas" && <div className="relative">
                  <h2 id={`sedes-${level}-title`} className="text-3xl leading-9.5 tracking-tight text-neutral-900">
                    <span className="font-black">{t(`sedes.group.${level}.bold`, { count: sedes.length })}</span>{" "}
                    <span className="font-light">{t(`sedes.group.${level}.light`)}</span>
                  </h2>
                  <p className="mt-1 text-[15px] text-neutral-600">{t(`sedes.group.${level}.hint`)}</p>
                </div>}
                <ul className={`relative grid list-none gap-5 ${GRID[level]}`}>
                  {sedes.map((sede) => (
                    <li key={sede.slug}>
                      <SedeCard sede={sede} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </>
        )}
      </Container>
    </>
  );
};
