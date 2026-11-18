import { redirect } from "next/navigation";

/**
 * «Escenarios» se unió a «Sedes y escenarios». La ruta se conserva para que los
 * enlaces que ya existían no lleven a un 404.
 */
export default function EscenariosPage() {
  redirect("/sedes");
}
