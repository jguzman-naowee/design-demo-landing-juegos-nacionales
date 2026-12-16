import Link from "next/link";
import { Container } from "@/components/UX-UI/Container";
import { routeHref } from "@/config/routes";
import { getLocale, getT } from "@/i18n/server";
import { MedalDot } from "@/modules/competition/components/MedalDot";
import { FINAL_START_DATE } from "@/modules/competition/constants";
import { hoyDeEtapa } from "@/modules/competition/etapa";
import { buildMedalTable } from "@/modules/competition/medals";
import { datosDe } from "@/modules/competition/porEtapa";
import { daysBetween } from "@/modules/schedule/gamesSchedule";
import { Flag } from "@/shared/components/competition/Flag";
import { DateTbcInfo } from "@/shared/components/DateTbcInfo";
import { SessionStatusLabel } from "@/shared/components/competition/SessionStatusPill";

// Copys de las dos piezas propuestas; pasan al diccionario cuando se aprueben.
const COPY = {
  proposal: "Propuesta de diseño",
  countdown: "Cuenta regresiva",
  countdownTitle: (n: number) => `Faltan ${n} días para la inauguración`,
  opening: "Inauguración",
  today: "Hoy en los Juegos",
  live: "Competencias del día",
  medals: "Medallero parcial",
  allCalendar: "Ver el calendario completo",
  allMedals: "Ver el medallero",
} as const;

const SESSIONS_SHOWN = 4;
const LEADERS_SHOWN = 3;

const BADGE = "rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-semibold text-neutral-600";
// Título y enlace en una fila; en móvil el enlace baja si no cabe. Cebra: filas pares en gris sutil.
// Las dos listas llevan borde y se estiran al alto de la fila; las filas reparten el sobrante.
const HEAD = "flex flex-wrap items-center justify-between gap-x-3";
const ROW = "flex min-h-14 flex-1 items-center gap-3 bg-surface px-4 py-2 even:bg-surface-muted";
const LIST = "flex flex-1 flex-col overflow-hidden rounded-2xl border border-border-soft";
const LINK = "inline-flex min-h-11 items-center text-sm font-extrabold text-brand-primary hover:underline";

/** Cuenta regresiva a la inauguración. PROPUESTA: solo se pinta antes del arranque. */
export const HomeCountdown = async () => {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const days = daysBetween(hoyDeEtapa("antes"), FINAL_START_DATE);
  const openingDate = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(`${FINAL_START_DATE}T00:00:00Z`));

  return (
    <section aria-labelledby="home-cuenta" className="bg-surface pt-10">
      <Container>
        <div className="flex flex-col gap-6 rounded-container bg-surface-muted px-6 py-6 sm:flex-row sm:items-center sm:justify-between md:px-8">
          <div className="flex min-w-0 flex-col gap-2">
            <p className="text-xs font-bold tracking-label text-neutral-600 uppercase">{COPY.countdown}</p>
            <h2 id="home-cuenta" className="text-2xl leading-8 font-extrabold text-ink">
              {COPY.countdownTitle(days)}
            </h2>
            <p className="flex flex-wrap items-center text-base text-ink-soft">
              <span>
                {COPY.opening}: <strong className="font-bold text-ink">{openingDate}</strong>
              </span>
              <DateTbcInfo kind="games" className="-my-2 ml-1" />
            </p>
            <span className="flex flex-wrap items-center gap-2">
              <span className={BADGE}>{COPY.proposal}</span>
              <span className={BADGE}>{t("medals.exampleData")}</span>
            </span>
          </div>
          <span
            aria-hidden
            className="flex size-28 flex-none flex-col items-center justify-center self-start rounded-2xl bg-surface text-ink sm:self-center"
          >
            <span className="text-5xl leading-none font-extrabold tabular-nums">{days}</span>
            <span className="mt-1 text-xs leading-none font-bold uppercase">{t("schedule.now.daysUnit")}</span>
          </span>
        </div>
      </Container>
    </section>
  );
};

/** Franja «Hoy en los Juegos»: sesiones en juego y los tres primeros del medallero parcial. PROPUESTA. */
export const HoyEnLosJuegos = async () => {
  const t = await getT();
  const datos = datosDe("en-juego");
  const sessions = datos.listSessions({ status: "live" }).slice(0, SESSIONS_SHOWN);
  const leaders = buildMedalTable(undefined, datos.medals)
    .filter((row) => row.total > 0)
    .slice(0, LEADERS_SHOWN);

  return (
    <section aria-labelledby="home-hoy" className="bg-surface pt-10">
      <Container>
        {/* En desktop el Container ya da el margen lateral: sin px ni pb alinea con las secciones vecinas (DC-277). */}
        <div className="flex flex-col gap-6 px-6 py-6 md:px-8 lg:px-0 lg:pb-0">
          <h2 id="home-hoy" className="text-2xl leading-8 font-extrabold text-ink">
            {COPY.today}
          </h2>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div className="flex min-w-0 flex-col gap-3">
              <div className={HEAD}>
                <h3 className="text-sm font-bold tracking-label text-neutral-600 uppercase">{COPY.live}</h3>
                <Link href={routeHref("scheduleResults")} className={LINK}>
                  {COPY.allCalendar}
                </Link>
              </div>
              <ul className={LIST}>
                {sessions.map((session) => {
                  const event = datos.getEvent(session.eventId);
                  const sport = event && datos.getSport(event.sportId);
                  return (
                    <li key={session.id} className={ROW}>
                      <span className="min-w-0 flex-1">
                        <Link
                          href={`/resultados/${session.eventId}`}
                          className="font-bold text-ink hover:text-brand-primary hover:underline"
                        >
                          {sport?.name} · {event?.name}
                        </Link>
                        <span className="block text-xs text-ink-soft">
                          {[event?.category, session.round, datos.getVenue(session.venueId)?.name].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                      <SessionStatusLabel status={session.status} />
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="flex min-w-0 flex-col gap-3">
              <div className={HEAD}>
                <h3 className="text-sm font-bold tracking-label text-neutral-600 uppercase">{COPY.medals}</h3>
                <Link href={routeHref("medals")} className={LINK}>
                  {COPY.allMedals}
                </Link>
              </div>
              <ol className={LIST}>
                {leaders.map((row, index) => {
                  const delegation = datos.getDelegation(row.delegationId);
                  return (
                    <li key={row.delegationId} className={ROW}>
                      <span className="w-5 flex-none text-sm font-extrabold text-ink tabular-nums">{index + 1}</span>
                      <Flag url={delegation?.flagUrl} width={28} />
                      <span className="min-w-0 flex-1 font-bold text-ink">{delegation?.name}</span>
                      {(["gold", "silver", "bronze"] as const).map((type) => (
                        <span key={type} className="inline-flex items-center gap-1 text-sm font-bold text-ink tabular-nums">
                          <MedalDot type={type} />
                          {row[type]}
                          <span className="sr-only"> {t(`medals.type.${type}`)}</span>
                        </span>
                      ))}
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};
