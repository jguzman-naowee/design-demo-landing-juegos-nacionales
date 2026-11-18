import { redirect } from "next/navigation";

/** Calendario y resultados son una sola vista. Conserva los enlaces a `/resultados`. */
export default function ResultsRedirect() {
  redirect("/calendario-resultados");
}
