import type { Metadata } from "next";
import { getT } from "@/i18n/server";
import { VolunteerSignupView } from "@/modules/voluntarios/views/VolunteerSignupView";

export const generateMetadata = async (): Promise<Metadata> => ({
  title: (await getT())("page.volunteerSignup"),
  description: "Formulario de inscripción de voluntarios de los Juegos Nacionales y Paranacionales 2027.",
});

export default function VolunteerSignupPage() {
  return <VolunteerSignupView />;
}
