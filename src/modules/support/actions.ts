"use server";

import { http } from "@/services/baseRequest";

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
  input: SupportRequestInput,
): Promise<SupportRequestResult> => {
  const endpoint = process.env.SUPPORT_ENDPOINT?.trim();

  if (!endpoint) {
    return {
      status: "error",
      message:
        "El envío de solicitudes todavía no está configurado. Escríbenos mientras tanto al correo de soporte.",
    };
  }

  try {
    await http.post(endpoint, {
      // El backend espera `snake_case`; el dominio de la landing es `camelCase`.
      request_type: input.requestType,
      first_name: input.firstName,
      last_name: input.lastName,
      email: input.email,
      phone: input.phone,
      institution: input.institution,
      dane_code: input.daneCode,
      message: input.message,
    });

    return { status: "ok" };
  } catch {
    // El detalle del fallo se queda en el servidor: al usuario se le da algo
    // sobre lo que pueda actuar.
    return {
      status: "error",
      message:
        "No pudimos registrar tu solicitud. Inténtalo de nuevo en unos minutos.",
    };
  }
};
