"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/UX-UI/Button";
import { Checkbox } from "@/components/UX-UI/form/Checkbox";
import { Field } from "@/components/UX-UI/form/Field";
import { Select } from "@/components/UX-UI/form/Select";
import { TextArea } from "@/components/UX-UI/form/TextArea";
import { TextInput } from "@/components/UX-UI/form/TextInput";
import { submitSupportRequest } from "../actions";
import { REQUEST_TYPES } from "../constants";
import { useT } from "@/i18n/LocaleProvider";

/**
 * Formulario de solicitud de soporte.
 *
 * La validación es del navegador (`required`, `type="email"`, `pattern`) y no una
 * a mano: es la que ya conoce el usuario, funciona sin JavaScript cargado y
 * anuncia los errores en su idioma. Encima se añade el estado de envío y el
 * mensaje de resultado, que sí necesitan cliente.
 *
 * Las dos aceptaciones son casillas, no radios como en el diseño: son decisiones
 * independientes y con radios marcar una desmarcaría la otra.
 */
export const SupportRequestForm = () => {
  const t = useT();
  const [result, setResult] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);

    startTransition(async () => {
      const response = await submitSupportRequest({
        requestType: String(data.get("requestType") ?? ""),
        firstName: String(data.get("firstName") ?? ""),
        lastName: String(data.get("lastName") ?? ""),
        email: String(data.get("email") ?? ""),
        phone: String(data.get("phone") ?? ""),
        // institution: String(data.get("institution") ?? ""),
        // daneCode: String(data.get("daneCode") ?? ""),
        message: String(data.get("message") ?? ""),
      });

      setSent(response.status === "ok");
      setResult(
        response.status === "ok"
          ? "Recibimos tu solicitud. Te responderemos al correo indicado."
          : response.message,
      );
    });
  };

  return (
    <form onSubmit={onSubmit} className="flex max-w-180 flex-col gap-6 pt-6">
      <div className="flex flex-col gap-6">
        <Field label={t("form.requestType")} htmlFor="requestType" required>
          <Select
            id="requestType"
            name="requestType"
            required
            placeholder={t("form.requestTypePlaceholder")}
            options={REQUEST_TYPES.map(({ value, labelKey }) => ({
            value,
            label: t(labelKey),
          }))}
          />
        </Field>

        {/* Dos por fila desde `md`: en móvil, dos campos de 48px lado a lado
            quedan por debajo del ancho mínimo cómodo para escribir. */}
        <div className="flex flex-col gap-4 md:flex-row">
          <Field
            label={t("form.firstName")}
            htmlFor="firstName"
            required
            className="flex-1"
          >
            <TextInput
              id="firstName"
              name="firstName"
              required
              autoComplete="given-name"
              placeholder={t("form.firstNamePlaceholder")}
            />
          </Field>

          <Field label={t("form.lastName")} htmlFor="lastName" required className="flex-1">
            <TextInput
              id="lastName"
              name="lastName"
              required
              autoComplete="family-name"
              placeholder={t("form.lastNamePlaceholder")}
            />
          </Field>
        </div>

        <div className="flex flex-col gap-4 md:flex-row">
          <Field
            label={t("form.email")}
            htmlFor="email"
            required
            className="flex-1"
          >
            <TextInput
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="nombre@correo.com"
            />
          </Field>

          <Field
            label={t("form.phone")}
            htmlFor="phone"
            required
            className="flex-1"
          >
            <TextInput
              id="phone"
              name="phone"
              type="tel"
              required
              autoComplete="tel"
              // `inputMode` numérico sin restringir el formato: los teléfonos
              // llevan espacios, guiones y prefijos según quien los escriba.
              inputMode="tel"
              placeholder="300 000 0000"
            />
          </Field>
        </div>

        {/* Ocultos a pedido de diseño (2026-08-10): institución y código DANE
            salen del formulario. El backend los sigue aceptando, así que
            reactivarlos es descomentar esto y las dos líneas del `onSubmit`.
        <Field label={t("form.institution")} htmlFor="institution" required>
          <TextInput
            id="institution"
            name="institution"
            required
            placeholder={t("form.institutionPlaceholder")}
          />
        </Field>

        <Field label={t("form.daneCode")} htmlFor="daneCode" required>
          <TextInput
            id="daneCode"
            name="daneCode"
            required
            inputMode="numeric"
            placeholder={t("form.daneCodePlaceholder")}
          />
        </Field>
        */}

        <Field label={t("form.help")} htmlFor="message" required>
          <TextArea
            id="message"
            name="message"
            required
            rows={5}
            placeholder={t("form.helpPlaceholder")}
          />
        </Field>
      </div>

      <div className="flex flex-col gap-2">
        <Checkbox
          name="terms"
          required
          label={t("form.terms")}
        />
        <Checkbox
          name="privacy"
          required
          label={t("form.privacy")}
        />
      </div>

      <div className="h-px bg-dark-blue-100" />

      <div className="flex flex-col gap-3">
        <Button
          type="submit"
          variant="success"
          size="lg"
          disabled={isPending}
          className="h-12 w-full text-sm"
        >
          {isPending ? t("form.submitting") : t("form.submit")}
        </Button>

        {/* `role="status"` y no `alert`: el resultado se anuncia sin interrumpir
            lo que la persona esté haciendo. */}
        {result && (
          <p
            role="status"
            className={
              sent
                ? "text-sm leading-5 text-green-500"
                : "text-sm leading-5 text-accent-red"
            }
          >
            {result}
          </p>
        )}
      </div>
    </form>
  );
};
