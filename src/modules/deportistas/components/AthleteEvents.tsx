import { CalendarDays, ChevronDown, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import type { Etapa } from "@/modules/competition/etapa";
import { MedalDot } from "@/modules/competition/components/MedalDot";
import { Medal } from "@/shared/components/competition/Medal";
import {
  getFinalDelegation,
  standingsOfEvent,
  type Appearance,
} from "@/modules/competition/lookups";
import { getEvent } from "@/modules/competition/queries";
import type { SessionStatus } from "@/modules/competition/types";
import { StandingsTable } from "@/modules/competition/components/StandingsTable";
import { StatusBadge } from "./StatusBadge";

// UTC y `es-CO` fijos: la fecha es de calendario, no de zona horaria, y así el
// servidor y el navegador pintan lo mismo.
const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("es-CO", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

const GRID =
  "grid gap-3 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1.2fr)_10rem] md:items-center md:gap-6";

const LINK =
  "underline-offset-4 transition-colors hover:text-green-500 hover:underline focus-visible:text-green-500 focus-visible:underline";

const LABEL =
  "text-2xs leading-4 font-semibold tracking-label text-neutral-600 uppercase";

/**
 * Lo que se muestra de una prueba depende de su tipo:
 *
 * - Individual: una fila por ronda, con el puesto y la marca; al abrir, cuándo y
 *   dónde.
 * - Conjunto: una sola fila por prueba (los partidos son de la delegación, no una
 *   prueba aparte cada uno); al abrir, la tabla de posiciones y los partidos.
 */
interface Row {
  key: string;
  items: Appearance[];
  team: boolean;
}

const groupRows = (appearances: Appearance[]): Row[] => {
  const rows: Row[] = [];
  const teamRows = new Map<string, Row>();
  for (const item of appearances) {
    if (item.sport.kind !== "team") {
      rows.push({ key: item.sessionId, items: [item], team: false });
      continue;
    }
    const known = teamRows.get(item.eventId);
    if (known) known.items.push(item);
    else {
      const row = { key: item.eventId, items: [item], team: true };
      teamRows.set(item.eventId, row);
      rows.push(row);
    }
  }
  return rows;
};

/** Una prueba de conjunto está terminada solo si lo están todos sus partidos. */
const statusOf = (items: Appearance[]): SessionStatus =>
  items.some((i) => i.status === "live")
    ? "live"
    : items.every((i) => i.status === "finished")
      ? "finished"
      : "scheduled";

/**
 * Pruebas del deportista, al modo de la ficha de referencia: columnas Prueba ·
 * Fase · Estado y, en cada fila, un detalle que se despliega.
 *
 * El desplegable es un `<details>` nativo: funciona con teclado y lector de
 * pantalla sin gestionar foco ni estado, y no necesita JavaScript.
 *
 * Sin pictograma en las filas: el deporte es uno solo y ya está en la cabecera.
 */
export const AthleteEvents = async ({
  appearances,
  classification,
  delegationId,
  etapa,
}: {
  appearances: Appearance[];
  classification?: string;
  /** Delegación del deportista: es la que se resalta en la tabla de posiciones. */
  delegationId: string;
  /** Etapa en que se pintan las posiciones de los deportes de conjunto. */
  etapa: Etapa;
}) => {
  const t = await getT();

  return (
    <div className="overflow-hidden rounded-container border border-border-soft bg-surface">
      <div
        aria-hidden
        className={cn(
          GRID,
          "hidden bg-surface-muted px-5 py-3.5 text-xs font-semibold tracking-label text-neutral-600 uppercase md:grid",
        )}
      >
        <span>{t("athletes.col.event")}</span>
        <span>{t("athletes.profile.col.phase")}</span>
        <span>{t("athletes.profile.col.status")}</span>
      </div>

      <ul className="list-none">
        {groupRows(appearances).map(({ key, items, team }) => {
          const item = team
            ? (items.find((i) => i.status === "live") ??
              items.find((i) => i.status === "scheduled") ??
              items[items.length - 1])
            : items[0];
          const status = team ? statusOf(items) : item.status;

          // «800 m · Juvenil · Masculino» → nombre de la prueba y sus etiquetas.
          const [name, ...tags] = item.eventLabel.split(" · ");

          const result = item.match
            ? t("final.versus", {
                own: item.match.own,
                other: item.match.other,
                rival: getFinalDelegation(item.match.rivalId)?.name ?? "",
              })
            : item.position
              ? t("final.position", { n: item.position })
              : "";

          // En conjunto la fase resume la prueba: ganados y perdidos hasta ahora.
          const played = items.flatMap((i) => (i.match ? [i.match] : []));
          const won = played.filter((m) => m.own > m.other).length;
          const lost = played.filter((m) => m.own < m.other).length;
          const record = t("athletes.team.record", {
            won: t(
              won === 1
                ? "athletes.team.wonCount.one"
                : "athletes.team.wonCount.other",
              { n: won },
            ),
            lost: t(
              lost === 1
                ? "athletes.team.lostCount.one"
                : "athletes.team.lostCount.other",
              { n: lost },
            ),
          });
          const summary = team
            ? played.length > 0
              ? record
              : ""
            : [result, item.mark].filter(Boolean).join(" · ");

          return (
            <li
              key={key}
              className="border-t border-border-soft first:border-t-0 md:first:border-t"
            >
              <details className="group details-animated">
                <summary
                  className={cn(
                    GRID,
                    "cursor-pointer list-none px-5 py-4 transition-colors duration-150 focus-visible:bg-surface-muted/60 [&::-webkit-details-marker]:hidden",
                  )}
                >
                  <span className="flex min-w-0 flex-col gap-1.5">
                    <span className="font-display text-lg leading-6 font-bold text-neutral-900">
                      {getEvent(item.eventId) ? (
                        <Link
                          href={`/resultados/${item.eventId}`}
                          className={LINK}
                        >
                          {name}
                          {classification ? ` ${classification}` : ""}
                        </Link>
                      ) : (
                        <>
                          {name}
                          {classification ? ` ${classification}` : ""}
                        </>
                      )}
                    </span>
                    {tags.length > 0 && (
                      <span className="flex flex-wrap gap-1.5">
                        {tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-surface-muted px-2.5 py-0.5 text-xs text-neutral-600"
                          >
                            {tag}
                          </span>
                        ))}
                      </span>
                    )}
                  </span>

                  <span className="flex flex-col gap-0.5">
                    <span className="text-xs text-neutral-600">
                      {item.round}
                      {item.provisional &&
                        ` · ${t("athletes.profile.provisional")}`}
                    </span>
                    {summary && (
                      <span className="flex items-center gap-2 text-base font-semibold text-neutral-900">
                        {/* Solo la final terminada da medalla: el texto ya dice el puesto. */}
                        {!team && item.medal && (
                          <Medal
                            type={item.medal}
                            variant="position"
                            size={24}
                            label={t(`medals.type.${item.medal}`)}
                            className="shrink-0"
                          />
                        )}
                        {summary}
                      </span>
                    )}
                  </span>

                  <span className="flex items-center justify-between gap-3">
                    <StatusBadge status={status}>
                      {status === "finished"
                        ? t("athletes.profile.status.finished")
                        : t(`final.status.${status}`)}
                    </StatusBadge>
                    <span className="flex size-9 items-center justify-center rounded-full transition-colors duration-150 hover:bg-surface-muted">
                      <ChevronDown
                        aria-hidden
                        className="size-5 text-neutral-900 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                      />
                    </span>
                  </span>
                </summary>

                {team ? (
                  <TeamDetail items={items} delegationId={delegationId} etapa={etapa} t={t} />
                ) : (
                  <dl
                    className={cn(
                      GRID,
                      "mx-2.5 mb-2.5 items-start rounded-control bg-surface-muted px-2.5 py-4",
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <CalendarDays
                        aria-hidden
                        className="mt-0.5 size-5 flex-none text-green-500"
                      />
                      <div>
                        <dt className="sr-only">
                          {t("athletes.profile.when")}
                        </dt>
                        <dd className="text-base font-semibold text-neutral-900">
                          {formatDate(item.date)}
                        </dd>
                        <dd className="text-sm text-neutral-600">
                          {t("final.day", { day: item.day })}
                        </dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin
                        aria-hidden
                        className="mt-0.5 size-5 flex-none text-green-500"
                      />
                      <div>
                        <dt className="sr-only">
                          {t("athletes.profile.venue")}
                        </dt>
                        <dd className="text-base font-semibold text-neutral-900">
                          {item.venue?.name ?? "—"}
                        </dd>
                      </div>
                    </div>
                    {item.medal && (
                      <div>
                        <dt className={LABEL}>{t("athletes.profile.medal")}</dt>
                        <dd className="mt-1 flex items-center gap-2 text-base font-semibold text-neutral-900">
                          <MedalDot type={item.medal} />
                          {t(`medals.type.${item.medal}`)}
                        </dd>
                      </div>
                    )}
                  </dl>
                )}
              </details>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

type T = Awaited<ReturnType<typeof getT>>;

const Flag = ({ slug }: { slug: string }) => (
  <Image
    src={`/images/delegaciones/${slug}.png`}
    alt=""
    width={28}
    height={18}
    className="h-[18px] w-7 flex-none rounded-[3px] border border-border-soft object-cover"
  />
);

/**
 * Detalle de una prueba de conjunto: la tabla de posiciones de la fase de grupos
 * (con la delegación del deportista resaltada) y sus partidos, uno por línea.
 */
const TeamDetail = ({
  items,
  delegationId,
  etapa,
  t,
}: {
  items: Appearance[];
  delegationId: string;
  etapa: Etapa;
  t: T;
}) => {
  // Con todos los partidos por jugar la tabla sería solo ceros: no se muestra.
  const all = standingsOfEvent(items[0].eventId, etapa);
  const standings = all.some((row) => row.played > 0) ? all : [];
  const medal = items.find((i) => i.medal)?.medal;

  return (
    <div className="mx-2.5 mb-2.5 flex flex-col gap-3 rounded-control bg-surface-muted p-2.5 sm:p-4">
      {standings.length > 0 && (
        <section className="rounded-container border border-border-soft bg-surface p-4 sm:p-5">
          <h3 className="font-display text-base font-bold text-neutral-900">
            {t("athletes.team.standings")}
          </h3>
          <div className="mt-3">
            <StandingsTable rows={standings} highlight={[delegationId]} />
          </div>
        </section>
      )}

      <section className="rounded-container border border-border-soft bg-surface p-4 sm:p-5">
        <h3 className="font-display text-base font-bold text-neutral-900">
          {t("athletes.team.matches")}
        </h3>
        <ul className="mt-3 list-none divide-y divide-border-soft">
          {items.map((match) => {
            const rival = getFinalDelegation(
              match.match?.rivalId ?? match.rivalId ?? "",
            );
            return (
              <li
                key={match.sessionId}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="text-xs text-neutral-600">
                    {match.round} · {t("final.day", { day: match.day })} ·{" "}
                    {formatDate(match.date)} · {match.time}
                  </p>
                  <p className="flex items-center gap-2.5 text-base font-semibold text-neutral-900">
                    {rival ? (
                      <>
                        <span className="font-normal text-neutral-600">
                          {t("athletes.team.versus")}
                        </span>
                        <Flag slug={rival.slug} />
                        {rival.name}
                      </>
                    ) : (
                      <span className="font-normal text-neutral-600">
                        {t("athletes.team.rivalPending")}
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {match.match ? (
                    <span className="font-display text-xl font-bold text-neutral-900 tabular-nums">
                      {match.match.own} – {match.match.other}
                    </span>
                  ) : null}
                  <StatusBadge status={match.status}>
                    {match.status === "finished"
                      ? t("athletes.profile.status.finished")
                      : t(`final.status.${match.status}`)}
                  </StatusBadge>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {medal && (
        <p className="flex items-center gap-2 px-1 text-base font-semibold text-neutral-900">
          <MedalDot type={medal} />
          {t(`medals.type.${medal}`)}
        </p>
      )}
    </div>
  );
};
