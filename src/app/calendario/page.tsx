import { redirect } from "next/navigation";

// El índice de deportes se fusionó en `/deportes`. 307 y no 308: el navegador
// cachea el permanente y la estructura todavía puede moverse.
export default function CalendarIndexPage() {
  redirect("/deportes");
}
