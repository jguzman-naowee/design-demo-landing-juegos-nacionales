import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pendingRoutes, pendingSection } from "@/config/routes";
import { getT } from "@/i18n/server";
import { ComingSoonView } from "@/modules/coming-soon/views/ComingSoonView";

/**
 * Secciones enlazadas por la navegación que aún no están construidas.
 *
 * Es una ruta comodín, así que solo entra cuando ninguna página real coincide: las
 * secciones publicadas siguen ganando, y una dirección que no enlaza el sitio
 * —escrita a mano o de un enlace roto de fuera— sigue cayendo en el 404. La
 * diferencia importa: el 404 dice "esto no existe", y estas secciones sí van a
 * existir.
 */
export const dynamicParams = false;

/**
 * Las rutas pendientes se conocen en compilación, así que se prerenderizan. Con
 * `dynamicParams` en `false`, cualquier otra combinación responde 404 sin llegar a
 * ejecutar la página.
 */
export const generateStaticParams = () =>
  pendingRoutes().map((route) => ({ slug: route.slice(1).split("/") }));

const sectionKeyOf = async (params: Promise<{ slug: string[] }>) => {
  const { slug } = await params;
  return pendingSection(`/${slug.join("/")}`);
};

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> => {
  const key = await sectionKeyOf(params);
  const t = await getT();

  return {
    title: key
      ? t("page.comingSoonSection", { section: t(key) })
      : t("page.comingSoon"),
    // Sin contenido que ofrecer, no hay nada que indexar. Se quita el `noindex`
    // cuando la sección se publique de verdad.
    robots: { index: false, follow: true },
  };
};

export default async function ComingSoonPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const key = await sectionKeyOf(params);
  if (!key) notFound();

  const t = await getT();
  return <ComingSoonView section={t(key)} />;
}
