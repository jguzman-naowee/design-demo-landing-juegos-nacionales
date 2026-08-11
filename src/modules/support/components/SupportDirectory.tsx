import Image from "next/image";
import { Panel } from "@/components/UX-UI/Panel";
import { getT } from "@/i18n/server";

/**
 * Directorio de contacto.
 *
 * Hoy es una pieza gráfica: el directorio real llegará como datos y entonces esto
 * pasa a ser una tabla o una lista de tarjetas. Se deja en su propio componente
 * justamente para que ese cambio no toque la vista.
 *
 * La imagen lleva `alt` descriptivo, pero un directorio dentro de una imagen no es
 * accesible: no se puede copiar un teléfono, ni buscarlo, ni leerlo con lector de
 * pantalla. Cuando existan los datos, hay que sustituirla.
 */
export const SupportDirectory = async () => {
  const t = await getT();

  return (
    <Panel title={t("support.directoryTitle")} bodyClassName="pt-6">
      <Image
        src="/images/mapa-directorio.png"
        alt={t("support.directoryAlt")}
        width={1080}
        height={1350}
        sizes="(min-width: 1024px) 809px, 100vw"
        className="h-auto w-full rounded-control border border-dark-blue-100"
      />
    </Panel>
  );
};
