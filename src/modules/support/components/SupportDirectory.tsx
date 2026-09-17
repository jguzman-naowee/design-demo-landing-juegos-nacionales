import { Panel } from "@/components/UX-UI/Panel";
import { EmptyState } from "@/shared/components/EmptyState";
import { getT } from "@/i18n/server";

/**
 * Directorio de contacto.
 *
 * Sin contenido todavía. Hasta la revisión con negocio aquí iba una pieza
 * gráfica —un mapa de Colombia dividido por regiones, con un contacto por
 * color—, que se retiró por dos motivos: los datos eran de prueba («Nombre
 * prueba», correos ficticios) y un directorio dentro de una imagen no sirve
 * como directorio. No se puede copiar un teléfono, ni buscarlo, ni leerlo con
 * lector de pantalla.
 *
 * Se conserva la sección con su título y se reemplaza solo el cuerpo: el
 * Directorio se enlaza desde el menú, así que quitarlo entero dejaría ese enlace
 * apuntando a nada.
 *
 * Cuando lleguen los datos reales, esto pasa a ser una tabla o una lista de
 * tarjetas. Se deja en su propio componente justamente para que ese cambio no
 * toque la vista.
 */
export const SupportDirectory = async () => {
  const t = await getT();

  return (
    <Panel title={t("support.directoryTitle")} bodyClassName="pt-6">
      <EmptyState message={t("support.directoryEmpty")} />
    </Panel>
  );
};
