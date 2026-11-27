import { Award, CalendarClock, Check, Mars, Venus } from "lucide-react";
import { Medal } from "./Medal";
import { SportPictogram } from "@/components/UX-UI/SportIcon/SportPictogram";
import type { SelectOption } from "@/components/UX-UI/SelectField";

const ICON = "size-5 text-neutral-600";

/** Opciones de deporte (valor = id) con su pictograma a la izquierda. */
export const withSportIcons = (options: SelectOption[]): SelectOption[] =>
  options.map((option) => ({
    ...option,
    icon: (
      <SportPictogram
        sportId={option.value}
        name={option.label}
        size={22}
        className="size-5.5 object-contain"
      />
    ),
  }));

const GENDER = {
  femenino: <Venus aria-hidden className={ICON} />,
  masculino: <Mars aria-hidden className={ICON} />,
} as Record<string, SelectOption["icon"]>;
const STATUS = {
  scheduled: <CalendarClock aria-hidden className={ICON} />,
  live: (
    <span
      aria-hidden
      className="size-2.5 animate-pulse rounded-full bg-accent-green-strong motion-reduce:animate-none"
    />
  ),
  finished: <Check aria-hidden className={ICON} />,
} as Record<string, SelectOption["icon"]>;

/** Pone icono a las opciones de los filtros de deporte, género y estado; los demás pasan igual. */
export const withFilterIcons = (
  param: string,
  options: SelectOption[],
): SelectOption[] => {
  if (param === "deporte") return withSportIcons(options);
  const icons =
    param === "genero" ? GENDER : param === "estado" ? STATUS : undefined;
  return icons
    ? options.map((option) => ({ ...option, icon: icons[option.value] }))
    : options;
};

/** Opciones de medalla (`any`, `gold`, `silver`, `bronze`) con su medalla a la izquierda. */
export const withMedalIcons = (options: SelectOption[]): SelectOption[] =>
  options.map((option) => ({
    ...option,
    icon:
      option.value === "gold" ||
      option.value === "silver" ||
      option.value === "bronze" ? (
        <Medal type={option.value} size={22} label="" />
      ) : (
        <Award aria-hidden className={ICON} />
      ),
  }));
