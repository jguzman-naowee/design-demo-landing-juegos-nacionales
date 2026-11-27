import type { Metadata } from "next";
import { getT } from "@/i18n/server";
import { VOLUNTARIOS } from "@/modules/voluntarios/data";
import { VoluntariosView } from "@/modules/voluntarios/views/VoluntariosView";

export const revalidate = 300;

export const generateMetadata = async (): Promise<Metadata> => ({
  title: (await getT())("page.volunteers"),
  description: VOLUNTARIOS.tagline,
});

export default function VoluntariosPage() {
  return <VoluntariosView />;
}
