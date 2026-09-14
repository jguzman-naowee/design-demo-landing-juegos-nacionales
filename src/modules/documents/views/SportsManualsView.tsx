import { MOBILE_ART_RATIO } from "@/components/UX-UI/Banner";
import { DocumentsView } from "./DocumentsView";
import { getT } from "@/i18n/server";

/**
 * Opciones del desplegable. Los slugs viajan en la URL (`?tipo=`), así que se
 * puede enlazar directamente a los deportes de conjunto.
 *
 * Provisional: cuando el CMS gestione la clasificación, esto pasa a
 * `content.listDocumentCategories("instructivos")`.
 */
const SPORT_KINDS = [
  { slug: "individuales", labelKey: "documents.sport.individual" },
  { slug: "conjunto", labelKey: "documents.sport.team" },
] as const;

/** Un valor de página inválido cae a la 1 en vez de reventar. */
const toPage = (value?: string) => {
  const parsed = Number(value ?? 1);
  return Number.isFinite(parsed) && parsed > 0 ? Math.trunc(parsed) : 1;
};

/** Un tipo desconocido se ignora: equivale a "sin filtrar". */
const toCategory = (value?: string) =>
  SPORT_KINDS.some((kind) => kind.slug === value) ? value : undefined;

interface SportsManualsViewProps {
  /**
   * Ruta desde la que se está viendo. La vista se sirve en dos direcciones y los
   * enlaces de filtro y paginación se construyen sobre esta, para que filtrar no
   * mueva a nadie de la entrada por la que llegó. También marca el acceso activo
   * en el lateral.
   */
  href: string;
  page?: string;
  tipo?: string;
  q?: string;
}

/**
 * Manuales e instructivos de competencia, uno por deporte convocado.
 *
 * Una sola vista servida en dos direcciones, `/reglamento` y `/deportes`, porque
 * son la misma página: el lateral de accesos entra por la primera y el menú
 * principal por la segunda. Antes eran dos listados distintos sobre el mismo
 * contenido.
 *
 * La clasificación va en pestañas, con el buscador y el paginador debajo. Solo
 * se listan las que tienen documentos: la entrega de instructivos es de Juegos
 * Nacionales y no trae para-deportes, así que «Para deportes» y «Otro» abrían
 * siempre en vacío. Cuando lleguen los de Paranacionales se vuelven a añadir
 * aquí — la clasificación sigue existiendo en los fixtures y su rótulo en el
 * diccionario. Pestañas y búsqueda acotan en el servidor.
 */
export const SportsManualsView = async ({
  href,
  page,
  tipo,
  q,
}: SportsManualsViewProps) => {
  const t = await getT();

  return (
    <DocumentsView
      group="instructivos"
      title={t("documents.sportsManuals.title")}
      description={t("documents.sportsManuals.body")}
      breadcrumbLabel={t("documents.sportsManuals.crumb")}
      href={href}
      banner={{
        src: "/images/banner-deportes-y-manuales.png",
        // Sin arte propio para móvil: se recorta el panorámico. El rótulo va
        // centrado, así que sobrevive al recorte.
        mobileRatio: MOBILE_ART_RATIO.wideFallback,
        label: t("documents.sportsManuals.title"),
        // El arte lleva «Deportes y manuales» quemado, que es el nombre de la
        // sección y ya está en HTML real —migas y `h1`—, así que la imagen es
        // decorativa: con `alt` se anunciaría dos veces lo mismo. El arte
        // anterior decía «Instructivos de competencia», un texto que no estaba
        // en ningún otro sitio, y por eso sí lo llevaba descrito.
        alt: "",
      }}
      page={toPage(page)}
      categories={SPORT_KINDS.map(({ slug, labelKey }) => ({
        slug,
        label: t(labelKey),
      }))}
      category={toCategory(tipo)}
      searchable
      search={q?.trim() || undefined}
    />
  );
};
