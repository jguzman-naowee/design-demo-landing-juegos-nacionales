import { Newspaper } from "lucide-react";
import { Button } from "@/components/UX-UI/Button";
import { Container } from "@/components/UX-UI/Container";
import { content } from "@/content/services";
import { NewsFeature } from "@/modules/news/components/NewsFeature";
import { EmptyState } from "@/shared/components/EmptyState";

/** Notas destacadas en la home. El resto vive en `/noticias`. */
const FEATURED_LIMIT = 2;

/**
 * Últimas noticias. Server Component: pide las notas a la fuente de contenido
 * activa (fixtures hoy, CMS cuando exista) y no lleva nada al cliente.
 *
 * Las filas van a sangre —fuera de `Container`— porque la imagen de cada nota
 * muere contra el borde del viewport. Solo el encabezado y el CTA se alinean con
 * la columna del sitio.
 */
export const NewsSection = async () => {
  const { items } = await content.listPosts({ limit: FEATURED_LIMIT });

  return (
    <section aria-labelledby="noticias" className="bg-surface py-16">
      <Container className="flex flex-col items-center gap-10">
        <div className="flex max-w-282 flex-col items-center gap-4 text-center">
          <h2
            id="noticias"
            className="font-display text-display-xs text-neutral-900"
          >
            Noticias
          </h2>
          <p className="text-base leading-6 text-neutral-600">
            Conoce lo que pasa en el transcurso de los juegos a través de
            nuestras notas.
          </p>
        </div>
      </Container>

      {/* Encabezado y cuerpo separados: con la sección vacía el título se
          conserva y solo se reemplaza esto. */}
      {items.length === 0 ? (
        <Container className="mt-14">
          <EmptyState message="Aún no hay noticias publicadas." />
        </Container>
      ) : (
        <div className="mt-14 flex flex-col gap-6">
          {items.map((post, index) => (
            <NewsFeature
              key={post.id}
              post={post}
              imageSide={index % 2 === 0 ? "left" : "right"}
            />
          ))}
        </div>
      )}

      <Container className="mt-14 flex justify-center">
        <Button
          href="/noticias"
          variant="success"
          size="lg"
          className="h-12 px-6 text-sm"
        >
          <Newspaper aria-hidden className="size-5" strokeWidth={1.3} />
          Descubre más noticias
        </Button>
      </Container>
    </section>
  );
};
