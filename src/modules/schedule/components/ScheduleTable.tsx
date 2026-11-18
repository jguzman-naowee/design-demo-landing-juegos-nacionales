import { getT } from "@/i18n/server";
import type { TranslationKey } from "@/i18n/dictionary";
import { cn } from "@/lib/utils";

interface Deadline {
  day: number;
  month: TranslationKey;
  year: number;
}

interface Stage {
  deadline: number;
  group?: TranslationKey;
  label: TranslationKey;
}

const DEADLINES: Deadline[] = [
  { day: 30, month: "schedule.month.aug", year: 2025 },
  { day: 30, month: "schedule.month.mar", year: 2027 },
  { day: 30, month: "schedule.month.may", year: 2027 },
  { day: 30, month: "schedule.month.jun", year: 2027 },
  { day: 30, month: "schedule.month.sep", year: 2027 },
  { day: 30, month: "schedule.month.oct", year: 2027 },
];

// `deadline` es el índice de la columna que cierra la etapa.
const STAGES: Stage[] = [
  { label: "schedule.row.intent", deadline: 0 },
  { label: "schedule.row.numeric", deadline: 1 },
  {
    group: "schedule.group.longList",
    label: "schedule.row.national",
    deadline: 2,
  },
  {
    group: "schedule.group.longList",
    label: "schedule.row.paraNational",
    deadline: 3,
  },
  {
    group: "schedule.group.nominal",
    label: "schedule.row.national",
    deadline: 4,
  },
  {
    group: "schedule.group.nominal",
    label: "schedule.row.paraNational",
    deadline: 5,
  },
];

/** Tabla de cierres de inscripción por etapa (reemplaza el PNG del diseño). */
export const ScheduleTable = async () => {
  const t = await getT();

  return (
    // Desplazable y enfocable: en móvil la tabla conserva su letra y se recorre
    // con el dedo o el teclado. `relative` contiene los `sr-only` (absolutos), que
    // si no escapan del recorte y estiran el ancho de la página.
    <div
      role="region"
      aria-label={t("schedule.table.region")}
      tabIndex={0}
      className="relative w-full overflow-x-auto rounded-container border border-border-soft bg-surface"
    >
      <table className="w-full min-w-[44rem] border-collapse text-left text-sm text-ink md:text-base">
        <caption className="sr-only">{t("schedule.table.caption")}</caption>

        <thead>
          <tr className="border-b border-border-soft">
            <th
              scope="col"
              className="w-11 px-2 py-4 text-center font-bold md:w-16 md:px-3"
            >
              {t("schedule.table.number")}
            </th>
            <th scope="col" colSpan={2} className="px-3 py-4 font-bold md:px-4">
              {t("schedule.table.status")}
            </th>
            {DEADLINES.map((d) => (
              <th
                key={`${d.month}-${d.year}`}
                scope="col"
                className="w-[4.5rem] px-1 py-4 text-center align-bottom md:w-[5.5rem]"
              >
                <span className="block text-2xl leading-7 font-bold">
                  {d.day}
                </span>
                <span className="block font-semibold">{t(d.month)}</span>
                <span className="block text-sm text-ink-muted">{d.year}</span>
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {STAGES.map((stage, i) => {
            const startsGroup =
              stage.group !== undefined && STAGES[i - 1]?.group !== stage.group;
            const groupSize = STAGES.filter(
              (s) => s.group === stage.group,
            ).length;

            return (
              <tr
                key={`${stage.group ?? ""}-${stage.label}`}
                className="h-16 border-b border-border-soft last:border-b-0"
              >
                <td className="px-2 text-center md:px-3">
                  <span className="mx-auto flex size-8 items-center justify-center rounded-full bg-green-500 text-sm font-bold text-surface">
                    {i + 1}
                  </span>
                </td>

                {startsGroup && (
                  <th
                    scope="rowgroup"
                    rowSpan={groupSize}
                    className="w-24 border-r border-border-soft px-3 font-semibold md:w-36 md:px-4"
                  >
                    {t(stage.group!)}
                  </th>
                )}

                <th
                  scope="row"
                  colSpan={stage.group ? 1 : 2}
                  className="min-w-[8.5rem] px-3 font-normal md:px-4"
                >
                  {t(stage.label)}
                </th>

                {DEADLINES.map((d, col) => {
                  const closes = col === stage.deadline;
                  return (
                    <td key={`${d.month}-${d.year}`} className="px-1 py-2">
                      <span
                        className={cn(
                          "block h-10 rounded-[4px]",
                          closes ? "bg-green-500" : "bg-surface-muted",
                        )}
                      >
                        {closes && (
                          <span className="sr-only">
                            {t("schedule.legend")}
                          </span>
                        )}
                      </span>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
