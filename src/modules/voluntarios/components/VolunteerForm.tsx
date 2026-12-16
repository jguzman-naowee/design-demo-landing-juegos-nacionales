"use client";

import { CircleCheck } from "lucide-react";
import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import { Button } from "@/components/UX-UI/Button";
import { Checkbox } from "@/components/UX-UI/form/Checkbox";
import { Field } from "@/components/UX-UI/form/Field";
import { Select } from "@/components/UX-UI/form/Select";
import { TextInput } from "@/components/UX-UI/form/TextInput";
import { VOLUNTARIOS } from "../data";
import { COLOMBIA } from "../colombia";

const { documentTypes, minAge, photo } = VOLUNTARIOS;

const FILE_INPUT =
  "h-auto cursor-pointer py-2 file:mr-3 file:cursor-pointer file:rounded-control file:border-0 file:bg-green-50 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-green-500";
const MAX_MB = photo.maxBytes / (1024 * 1024);
const departmentOptions = Object.keys(COLOMBIA).map((d) => ({ value: d, label: d }));

const photoProblem = (file: File) => {
  if (!(photo.accept as readonly string[]).includes(file.type)) return "La foto debe ser JPG o PNG.";
  if (file.size > photo.maxBytes) return `La foto pesa más de ${MAX_MB} MB.`;
  return undefined;
};

/** Lado menor de la imagen en píxeles; 0 si no se puede leer. */
const shortSide = (url: string) =>
  new Promise<number>((resolve) => {
    const img = new Image();
    img.onload = () => resolve(Math.min(img.naturalWidth, img.naturalHeight));
    img.onerror = () => resolve(0);
    img.src = url;
  });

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
 * Inscripción de voluntarios: los campos del formulario de voluntarios de Acreditaciones, que es el que manda.
 * Demo sin backend: valida y confirma, pero los datos no salen del navegador.
 */
export const VolunteerForm = () => {
  const [birthDate, setBirthDate] = useState("");
  const [documentType, setDocumentType] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string>();
  const [department, setDepartment] = useState("");
  const [city, setCity] = useState("");
  const [sentName, setSentName] = useState<string | null>(null);
  const confirmationRef = useRef<HTMLHeadingElement>(null);

  const age = birthDate ? ageFrom(birthDate) : null;
  const tooYoung = age !== null && age < minAge;

  // La vista previa es un object URL: se libera al cambiar de foto y al salir.
  useEffect(() => () => {
    if (photoUrl) URL.revokeObjectURL(photoUrl);
  }, [photoUrl]);

  const onPhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    let problem = file ? photoProblem(file) : undefined;
    const url = file && !problem ? URL.createObjectURL(file) : null;
    if (url && (await shortSide(url)) < photo.minPx) problem = `La foto debe medir al menos ${photo.minPx} px por lado.`;
    if (!url || problem) {
      if (url) URL.revokeObjectURL(url);
      input.value = "";
      setPhotoUrl(null);
      setPhotoError(problem);
      return;
    }
    setPhotoError(undefined);
    setPhotoUrl(url);
  };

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
          La organización revisará tus datos y tu foto. Si todo está correcto, te asignará área, sede y turnos, y te acreditará.
        </p>
        <Button
          variant="secondary"
          onClick={() => {
            setSentName(null);
            setBirthDate("");
            setDocumentType("");
            setDepartment("");
            setCity("");
            setPhotoUrl(null);
          }}
        >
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
        <legend className="pb-4 text-lg leading-6 font-bold text-neutral-900">Lugar de residencia</legend>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="País" htmlFor="country" required>
            <TextInput id="country" name="country" value="Colombia" readOnly aria-readonly />
          </Field>
          <Field label="Departamento" htmlFor="department" required>
            <Select
              id="department"
              name="department"
              required
              placeholder="Selecciona"
              value={department}
              onChange={(e) => {
                setDepartment(e.target.value);
                setCity("");
              }}
              options={departmentOptions}
            />
          </Field>
          <Field label="Ciudad" htmlFor="city" required>
            <Select
              id="city"
              name="city"
              required
              disabled={!department}
              placeholder={department ? "Selecciona" : "Primero elige el departamento"}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              options={(COLOMBIA[department] ?? []).map((c) => ({ value: c, label: c }))}
            />
          </Field>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="pb-4 text-lg leading-6 font-bold text-neutral-900">Foto tipo documento</legend>
        <Field
          label={`Foto de frente, con fondo blanco (JPG o PNG, máx. ${MAX_MB} MB, mín. ${photo.minPx} px)`}
          htmlFor="photo"
          required
          error={photoError}
        >
          <TextInput
            id="photo"
            name="photo"
            type="file"
            required
            accept={photo.accept.join(",")}
            onChange={onPhoto}
            aria-invalid={photoError ? true : undefined}
            aria-describedby={photoError ? "photo-error" : undefined}
            className={FILE_INPUT}
          />
        </Field>
        {photoUrl && (
          // Vista previa local (blob:): `next/image` no optimiza URLs de objeto.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl} alt="Vista previa de tu foto tipo documento" className="h-32 w-28 rounded-control border border-border-soft object-cover" />
        )}
        <p className="text-sm leading-5 text-neutral-600">Sin gorra ni gafas oscuras, con buena luz.</p>
      </fieldset>

      <div className="flex flex-col gap-3">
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
