"use client";

import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { CountUp } from "./CountUp";

/** Las tres medallas de una fila y su total; con `delay`, cuentan hacia arriba. */
export const Counts = ({
  item,
  delay,
  muted,
}: {
  item: { gold: number; silver: number; bronze: number };
  delay?: number;
  muted?: boolean;
}) => {
  const total = item.gold + item.silver + item.bronze;
  const cell = (value: number, bold?: boolean) => (
    <td
      className={cn(
        "px-1 py-3 text-center tabular-nums md:px-2",
        bold && "font-bold",
        muted && value === 0 && "text-neutral-400",
      )}
    >
      {delay === undefined ? value : <CountUp value={value} delay={delay} />}
    </td>
  );
  return (
    <>
      {cell(item.gold)}
      {cell(item.silver)}
      {cell(item.bronze)}
      {cell(total, true)}
    </>
  );
};

export const ToggleButton = ({
  expanded,
  label,
  controls,
  onClick,
}: {
  expanded: boolean;
  label: string;
  controls?: string;
  onClick: () => void;
}) => (
  <button
    type="button"
    aria-expanded={expanded}
    aria-controls={controls}
    aria-label={label}
    onClick={onClick}
    className="-mx-0.5 ml-auto flex size-11 items-center justify-center rounded-full text-neutral-900 transition-colors hover:bg-surface-muted md:mx-0"
  >
    <ChevronDown
      aria-hidden
      className={cn(
        "size-5 transition-transform duration-200 motion-reduce:transition-none",
        expanded && "rotate-180",
      )}
    />
  </button>
);
