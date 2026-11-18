import { getT } from "@/i18n/server";
import type { MedalCount } from "../lookups";
import { MedalDot } from "./MedalDot";

/** Oro, plata y bronce de una delegación o un deportista. Los ceros se muestran. */
export const MedalSummary = async ({ count }: { count: MedalCount }) => {
  const t = await getT();

  return (
    <dl className="flex flex-wrap gap-3">
      {(["gold", "silver", "bronze"] as const).map((type) => (
        <div
          key={type}
          className="flex min-w-24 items-center gap-3 rounded-container border border-border-soft bg-surface px-4 py-3"
        >
          <MedalDot type={type} className="size-5" />
          <div>
            <dd className="font-display text-title-lg leading-none text-neutral-900 tabular-nums">
              {count[type]}
            </dd>
            <dt className="mt-1 text-xs text-neutral-600">
              {t(`medals.type.${type}`)}
            </dt>
          </div>
        </div>
      ))}
    </dl>
  );
};
