import { HomeView } from "@/modules/home/views/HomeView";

/**
 * Revalidación por tiempo. Cuando el CMS exista, se complementa con
 * revalidación on-demand vía webhook al publicar (CMS Central §6.6), y este
 * número pasa a ser solo la red de seguridad.
 */
export const revalidate = 300;

/** La `page.tsx` solo monta la vista. Toda la lógica vive en el módulo. */
export default function HomePage() {
  return <HomeView />;
}
