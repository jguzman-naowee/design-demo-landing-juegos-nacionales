
/**
 * Envío de una solicitud de soporte.
 *
 * Server Action: los datos son personales y no deben pasar por el cliente más de
 * lo imprescindible, y así la URL del destino no se publica en el bundle.
 *
 * Mientras `SUPPORT_ENDPOINT` no exista, la acción NO finge que envió: devuelve un
 * error explícito. Un formulario que responde "gracias" sin haber enviado nada es
 * peor que uno que avisa de que no está conectado — la persona se queda sin
 * soporte y sin saberlo.
 */

export interface SupportRequestInput {
  requestType: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  /**
   * Opcionales desde que diseño quitó los campos del formulario (2026-08-10).
   * El contrato con el backend no cambió: si vuelven a la pantalla, se envían
   * de nuevo sin tocar esta capa.
   */
  institution?: string;
  daneCode?: string;
  message: string;
}

export type SupportRequestResult =
  | { status: "ok" }
  | { status: "error"; message: string };

export const submitSupportRequest = async (
  _input: SupportRequestInput,
): Promise<SupportRequestResult> => ({
  /**
   * RAMA DE COPIA CONGELADA. En `main` esto es una Server Action que hace POST a
   * `SUPPORT_ENDPOINT`. Pages no ejecuta nada en servidor, así que el formulario
   * valida y responde, pero no envía.
   *
   * El mensaje es el mismo que da la landing real cuando no hay endpoint
   * configurado, que es justo el estado en el que está hoy.
   */
  status: "error",
  message:
    "El envío de solicitudes todavía no está configurado. Escríbenos mientras tanto al correo de soporte.",
});
