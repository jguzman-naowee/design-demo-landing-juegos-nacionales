import { Newspaper } from "lucide-react";
import { Button } from "@/components/UX-UI/Button";
import { Container } from "@/components/UX-UI/Container";
import { content } from "@/content/services";
import type { Post } from "@/content/types";
import { NewsFeature } from "@/modules/news/components/NewsFeature";
import { EmptyState } from "@/shared/components/EmptyState";
import { SoloEn } from "@/shared/components/etapa/SoloEn";
import { getT } from "@/i18n/server";

const CON_CONTENIDO = ["antes", "en-juego", "despues"] as const;

/** Notas destacadas en la home. El resto vive en `/noticias`. */
const FEATURED_LIMIT = 2;

/**
 * Notas destacadas, en el orden en que deben salir.
 *
 * La portada NO ordena por fecha: el orden es editorial y lo fija el diseño. Las
 * dos notas de hoy están fechadas al revés de como deben aparecer —los escenarios
 * en mayo de 2025, el comunicado en abril de 2026—, así que ningún criterio por
 * fecha da este orden sin falsear las fechas.
 *
 * Vive en código porque hoy no hay dónde marcarlo: cuando el CMS tenga un campo de
 * destacados —una bandera o una relación ordenada— esto se sustituye por esa
 * consulta y la constante desaparece.
 */
const FEATURED_SLUGS = [
  "47-escenarios-para-los-juegos-deportivos",
  "comunicado-reglamentacion-juegos-deportivos-nacionales",
];

/**
 * Resuelve las destacadas por slug.
 *
 * Si falta cualquiera de ellas, cae al listado por fecha: con el CMS activo estos
 * slugs no tienen por qué existir, y la portada no puede quedarse a medias ni
 * vacía por una nota que se haya despublicado.
 */
const featuredPosts = async (): Promise<Post[]> => {
  const found = (
    await Promise.all(FEATURED_SLUGS.map((slug) => content.getPostBySlug(slug)))
  ).filter((post): post is Post => post !== null);

  if (found.length === FEATURED_SLUGS.length) return found;

  const { items } = await content.listPosts({ limit: FEATURED_LIMIT });
  return items;
};

/**
 * Últimas noticias. Server Component: pide las notas a la fuente de contenido
 * activa (fixtures hoy, CMS cuando exista) y no lleva nada al cliente.
 *
 * Las filas van a sangre —fuera de `Container`— porque la imagen de cada nota
 * muere contra el borde del viewport. Solo el encabezado y el CTA se alinean con
 * la columna del sitio.
 */
export const NewsSection = async () => {
  const t = await getT();
  const items = await featuredPosts();

  return (
    <section aria-labelledby="noticias" className="bg-surface py-16">
      <Container className="flex flex-col items-center gap-10">
        <div className="flex max-w-282 flex-col items-center gap-4 text-center">
          <h2
            id="noticias"
            className="font-display text-display-xs text-neutral-900"
          >
            {t("home.news.title")}
          </h2>
          <p className="text-base leading-6 text-neutral-600">
            {t("home.news.body")}
          </p>
        </div>
      </Container>

      {/* Encabezado y cuerpo separados: con la sección vacía el título se
          conserva y solo se reemplaza esto. */}
      {items.length === 0 ? (
        <Container className="mt-14">
          <EmptyState message={t("home.news.empty")} />
        </Container>
      ) : (
        <>
          {/* `sin-contenido` = nada cargado: las notas de relleno no se muestran. */}
          <SoloEn etapas={["sin-contenido"]}>
            <Container className="mt-14">
              <EmptyState message={t("home.news.empty")} />
            </Container>
          </SoloEn>
          <SoloEn etapas={CON_CONTENIDO}>
            <div className="mt-14 flex flex-col gap-6">
              {items.map((post, index) => (
                <NewsFeature
                  key={post.id}
                  post={post}
                  imageSide={index % 2 === 0 ? "left" : "right"}
                />
              ))}
            </div>
          </SoloEn>
        </>
      )}

      <SoloEn etapas={CON_CONTENIDO}>
        <Container className="mt-14 flex justify-center">
          <Button
            href="/noticias"
            variant="success"
            size="lg"
            className="h-12 px-6 text-sm"
          >
            <Newspaper aria-hidden className="size-5" strokeWidth={1.3} />
            {t("home.news.cta")}
          </Button>
        </Container>
      </SoloEn>
    </section>
  );
};
