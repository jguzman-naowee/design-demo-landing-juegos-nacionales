"use client";

import { CircleCheck } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { Button } from "@/components/UX-UI/Button";
import { Checkbox } from "@/components/UX-UI/form/Checkbox";
import { Field } from "@/components/UX-UI/form/Field";
import { Select } from "@/components/UX-UI/form/Select";
import { TextInput } from "@/components/UX-UI/form/TextInput";
import { VOLUNTARIOS } from "../data";

const { documentTypes, minAge, roles } = VOLUNTARIOS;

/** Edad cumplida a hoy a partir de una fecha ISO (`YYYY-MM-DD`). */
const ageFrom = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  const today = new Date();
  const age = today.getFullYear() - y;
  const birthdayPassed = today.getMonth() + 1 > m || (today.getMonth() + 1 === m && today.getDate() >= d);
  return birthdayPassed ? age : age - 1;
};

const todayIso = () => new Date().toISOString().slice(0, 10);

/**
 * Inscripción de voluntarios; campos del registro de voluntarios (Excel de la organización).
 * Demo sin backend: valida y confirma, pero los datos no salen del navegador.
 */
export const VolunteerForm = () => {
  const [birthDate, setBirthDate] = useState("");
  const [documentType, setDocumentType] = useState("");
  const [area, setArea] = useState("");
  const [sentName, setSentName] = useState<string | null>(null);
  const confirmationRef = useRef<HTMLHeadingElement>(null);

  const age = birthDate ? ageFrom(birthDate) : null;
  const tooYoung = age !== null && age < minAge;
  const isMinor = age !== null && age >= minAge && age < 18;

  // Al confirmar, el foco pasa al mensaje para que el lector de pantalla lo anuncie.
  useEffect(() => {
    if (sentName) confirmationRef.current?.focus();
  }, [sentName]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (tooYoung) return;
    const data = new FormData(event.currentTarget);
    setSentName(String(data.get("firstName") ?? "").trim());
  };

  if (sentName !== null) {
    return (
      <div className="mt-6 flex flex-col items-start gap-3 rounded-container bg-green-50 p-6">
        <CircleCheck aria-hidden className="size-8 text-green-500" />
        <h3 ref={confirmationRef} tabIndex={-1} className="text-xl leading-7 font-bold text-neutral-900 outline-none">
          ¡Gracias, {sentName}! Recibimos tu inscripción.
        </h3>
        <p className="text-base leading-6 text-neutral-600">
          Te escribiremos al correo indicado con la fecha de la formación virtual y, después, tu sede y turnos.
        </p>
        <Button variant="secondary" onClick={() => setSentName(null)}>
          Inscribir a otra persona
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex max-w-180 flex-col gap-8 pt-6">
      <fieldset className="flex flex-col gap-4">
        <legend className="pb-4 text-lg leading-6 font-bold text-neutral-900">Datos personales</legend>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Primer nombre" htmlFor="firstName" required>
            <TextInput id="firstName" name="firstName" required autoComplete="given-name" />
          </Field>
          <Field label="Segundo nombre" htmlFor="middleName">
            <TextInput id="middleName" name="middleName" autoComplete="additional-name" />
          </Field>
          <Field label="Primer apellido" htmlFor="lastName" required>
            <TextInput id="lastName" name="lastName" required autoComplete="family-name" />
          </Field>
          <Field label="Segundo apellido" htmlFor="secondLastName">
            <TextInput id="secondLastName" name="secondLastName" />
          </Field>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Tipo de documento" htmlFor="documentType" required>
            <Select
              id="documentType"
              name="documentType"
              required
              placeholder="Selecciona"
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              options={[...documentTypes]}
            />
          </Field>
          <Field label="Número de documento" htmlFor="documentNumber" required>
            <TextInput
              id="documentNumber"
              name="documentNumber"
              required
              inputMode={documentType === "PA" || documentType === "PPT" || documentType === "CE" ? "text" : "numeric"}
              pattern="[A-Za-z0-9]{5,15}"
              title="Entre 5 y 15 caracteres, sin puntos ni espacios."
              placeholder="Sin puntos ni espacios"
            />
          </Field>
        </div>

        <Field
          label="Fecha de nacimiento"
          htmlFor="birthDate"
          required
          error={tooYoung ? `Debes tener al menos ${minAge} años para inscribirte.` : undefined}
          className="md:w-1/2 md:pr-2"
        >
          <TextInput
            id="birthDate"
            name="birthDate"
            type="date"
            required
            autoComplete="bday"
            max={todayIso()}
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            aria-invalid={tooYoung || undefined}
            aria-describedby={tooYoung ? "birthDate-error" : undefined}
          />
        </Field>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="pb-4 text-lg leading-6 font-bold text-neutral-900">Contacto</legend>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Correo electrónico" htmlFor="email" required>
            <TextInput id="email" name="email" type="email" required autoComplete="email" placeholder="nombre@correo.com" />
          </Field>
          <Field label="Celular" htmlFor="phone" required>
            <TextInput
              id="phone"
              name="phone"
              type="tel"
              required
              autoComplete="tel"
              inputMode="tel"
              placeholder="300 000 0000"
            />
          </Field>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="pb-4 text-lg leading-6 font-bold text-neutral-900">Voluntariado</legend>
        <Field label="Área de preferencia" htmlFor="area" required>
          <Select
            id="area"
            name="area"
            required
            placeholder="Selecciona un área"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            options={roles.map((role) => ({ value: role.id, label: role.title }))}
          />
        </Field>
        <p className="text-sm leading-5 text-neutral-600">
          La organización asigna el área y la sede definitivas según las necesidades de cada jornada.
        </p>
      </fieldset>

      <div className="flex flex-col gap-3">
        {isMinor && (
          <Checkbox name="guardianConsent" required label="Cuento con la autorización de mi madre, padre o acudiente para participar." />
        )}
        <Checkbox
          name="dataConsent"
          required
          label="Autorizo el tratamiento de mis datos personales conforme a la Ley 1581 de 2012."
        />
      </div>

      <div className="h-px bg-dark-blue-100" />

      <Button type="submit" variant="success" size="lg" className="h-12 w-full text-sm">
        Enviar inscripción
      </Button>
    </form>
  );
};
