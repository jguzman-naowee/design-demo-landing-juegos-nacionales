import { MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { SportPictogram } from "@/modules/competition/components/SportPictogram";
import { ExpandableTags } from "./ExpandableTags";
import { getSport } from "@/modules/competition/queries";
import type { Venue } from "@/modules/competition/types";

/**
 * Direcciones DE PRUEBA, hasta tener las reales: inventadas, solo para ver la
 * ficha completa. El modelo no trae `address`; cuando la traiga, manda ella.
 */
const EXAMPLE_ADDRESSES: Record<string, string> = {
  "estadio-atletismo": "Calle 63 # 59A-06",
  "coliseo-cubierto": "Carrera 70 # 80-12",
  "complejo-acuatico": "Avenida Suba # 115-30",
  velodromo: "Avenida Carrera 68 # 38-15",
  "coliseo-combate": "Calle 26 # 97-50",
  "estadio-futbol": "Carrera 7 # 160-25",
  "parque-deportivo": "Avenida Calle 24 # 99-40",
};

/**
 * Fotos DE PRUEBA, hasta tener las reales: tres imágenes de muestra repartidas
 * entre los escenarios. No son de estos recintos. Cuando el modelo traiga
 * `photoUrl`, manda esa.
 */
const EXAMPLE_PHOTOS: Record<string, string> = {
  "estadio-atletismo": "/images/escenarios/prueba-estadio.jpg",
  "coliseo-cubierto": "/images/escenarios/prueba-cancha.jpg",
  "complejo-acuatico": "/images/escenarios/prueba-pergola.jpg",
  velodromo: "/images/escenarios/prueba-estadio.jpg",
  "coliseo-combate": "/images/escenarios/prueba-cancha.jpg",
  "estadio-futbol": "/images/escenarios/prueba-pergola.jpg",
  "parque-deportivo": "/images/escenarios/prueba-estadio.jpg",
};

/** Dirección del escenario: la del modelo o, mientras no la haya, una DE PRUEBA. */
export const stageAddress = (venue: Venue): string | undefined =>
  venue.address ?? EXAMPLE_ADDRESSES[venue.id];

/** Para los escenarios sin foto asignada: una de las tres, según su id. */
const photoByHash = (id: string) => {
  const photos = [
    "/images/escenarios/prueba-estadio.jpg",
    "/images/escenarios/prueba-cancha.jpg",
    "/images/escenarios/prueba-pergola.jpg",
  ];
  const sum = [...id].reduce((total, char) => total + char.charCodeAt(0), 0);
  return photos[sum % photos.length];
};

/** Foto del escenario: la del modelo o, mientras no la haya, una de PRUEBA. */
export const stagePhoto = (venue: Venue) =>
  venue.photoUrl ?? EXAMPLE_PHOTOS[venue.id] ?? photoByHash(venue.id);

/** Coordenadas PROVISIONALES de los escenarios de Bogotá: el centro de la ciudad. */
const EXAMPLE_COORDS = { lat: 4.711, lng: -74.0721 };

/** Cómo se agrupan los deportes en la ventana de «Ver más». */
const LINK =
  "relative after:absolute after:-inset-y-2 after:inset-x-0 after:content-[''] underline-offset-4 transition-colors hover:text-green-500 hover:underline focus-visible:text-green-500 focus-visible:underline";

const GROUPS = [
  { kind: "individual", label: "stages.sportsIndividual" },
  { kind: "team", label: "stages.sportsTeam" },
] as const;

/**
 * Un escenario: dónde se juega y qué deportes alberga.
 *
 * Imagen arriba y, sobre su borde inferior, un panel blanco con el nombre, el
 * lugar y los deportes. Sin foto todavía, la imagen es un marcador con el
 * pictograma del primer deporte. El botón de mapa solo sale si el modelo trae
 * `mapUrl`: no se pinta un enlace que no lleva a ningún sitio.
 */
export const EscenarioCard = async ({
  venue,
  city,
  horizontal = false,
}: {
  venue: Venue;
  /** Foto a la izquierda y datos a la derecha: para cuando es el único escenario. */
  horizontal?: boolean;
  /** Nombre de la sede que lo alberga: es la ciudad de la ficha. */
  city: string;
}) => {
  const t = await getT();
  const sports = venue.sportIds.flatMap((id) => getSport(id) ?? []);
  const name = venue.name;
  const address = venue.address ?? EXAMPLE_ADDRESSES[venue.id];
  const coords =
    venue.lat !== undefined && venue.lng !== undefined
      ? { lat: venue.lat, lng: venue.lng }
      : venue.id in EXAMPLE_ADDRESSES
        ? EXAMPLE_COORDS
        : null;
  const mapHref = coords
    ? `https://www.google.com/maps?q=${coords.lat},${coords.lng}`
    : null;
  const pending = t("stages.pending");
  const photo = stagePhoto(venue);

  return (
    <article className={cn("group flex h-full flex-col overflow-hidden rounded-container border border-border-soft bg-surface transition-shadow duration-300 hover:shadow-[0_16px_40px_rgba(40,40,52,0.14)] motion-reduce:transition-none", horizontal && "sm:flex-row")}>
      {/* Con foto del modelo (`photoUrl`) o, mientras no la haya, una de PRUEBA. */}
      {photo ? (
        <div className={cn("relative aspect-[16/8] w-full overflow-hidden bg-surface-muted", horizontal && "sm:aspect-auto sm:min-h-64 sm:w-2/5 sm:flex-none")}>
          <Image
            src={photo}
            alt=""
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 90vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
          />
        </div>
      ) : (
        <div
          aria-hidden
          className="flex aspect-[16/8] items-center justify-center bg-surface-muted"
        >
          {sports[0] && (
            <SportPictogram
              sportId={sports[0].id}
              className="size-20 opacity-60"
            />
          )}
        </div>
      )}

      {/* Una sola tarjeta: el contenido va bajo la foto, sin panel flotante. */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-title-lg font-bold text-neutral-900">
              <Link href={`/escenarios/${venue.id}`} className={LINK}>
                {name}
              </Link>
            </h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-neutral-600">
              <MapPin aria-hidden className="size-4 flex-none" />
              <span>{city}</span>
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm text-neutral-600">
          <dt className="font-semibold">{t("stages.address")}</dt>
          <dd>{address ?? pending}</dd>
          <dt className="font-semibold">{t("stages.coords")}</dt>
          <dd>
            {coords ? `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}` : pending}
          </dd>
        </dl>

        {mapHref && (
          <a
            href={mapHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t("stages.viewOnMap")} — ${name} (${t("sportsHub.newTab")})`}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border-soft px-4 py-2 text-sm font-semibold text-neutral-900 transition-colors hover:border-green-500 hover:bg-green-500 hover:text-white"
          >
            <MapPin aria-hidden className="size-4" />
            {t("stages.viewOnMap")}
          </a>
        )}

        <div className="mt-4">
          <p className="text-xs font-semibold tracking-label text-neutral-600 uppercase">
            {t("stages.sports")}
          </p>
          <ExpandableTags
            title={t("stages.sportsIn", { name })}
            description={t("stages.sportsDialogBody")}
            items={sports.map((sport) => (
              <li
                key={sport.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted py-1 pr-2.5 pl-1.5 text-xs font-semibold text-neutral-900"
              >
                <SportPictogram sportId={sport.id} className="size-5" />
                <Link href={`/deportes/${sport.id}#calendario`} className={LINK}>
                  {sport.name}
                </Link>
              </li>
            ))}
          >
            {GROUPS.map(({ kind, label }) => {
              const group = sports.filter((sport) => sport.kind === kind);
              if (group.length === 0) return null;
              return (
                <section key={kind}>
                  <h3 className="flex items-center gap-3 font-display text-base font-bold text-neutral-600">
                    {t(label)}
                    <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-sm">
                      {group.length}
                    </span>
                  </h3>
                  <ul className="mt-3 grid list-none gap-2 sm:grid-cols-2">
                    {group.map((sport) => (
                      <li
                        key={sport.id}
                        className="flex items-center gap-3 rounded-full border border-border bg-surface px-3 py-2"
                      >
                        <SportPictogram
                          sportId={sport.id}
                          className="size-7 flex-none"
                        />
                        <Link
                          href={`/deportes/${sport.id}#calendario`}
                          className={`font-display text-sm font-semibold ${LINK}`}
                        >
                          {sport.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </ExpandableTags>
        </div>
      </div>
    </article>
  );
};
