import type { Metadata } from "next";
import { getT } from "@/i18n/server";
import { ScheduleView } from "@/modules/schedule/views/ScheduleView";

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getT();

  return {
    title: t("page.schedule"),
    description: `${t("schedule.subtitle")} — ${t("schedule.legend")}.`,
  };
};

export default function SchedulePage() {
  return <ScheduleView />;
}
