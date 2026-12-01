"use client";

import { CircleCheck } from "lucide-react";
import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import { Button } from "@/components/UX-UI/Button";
import { Checkbox } from "@/components/UX-UI/form/Checkbox";
import { Field } from "@/components/UX-UI/form/Field";
import { Select } from "@/components/UX-UI/form/Select";
import { TextInput } from "@/components/UX-UI/form/TextInput";
import { VENUES } from "@/modules/sedes/data";
import { MAX_AREAS, MAX_SEDES, VOLUNTARIOS } from "../data";

const { committeeDocuments, documentTypes, minAge, photo, roles } = VOLUNTARIOS;

const FILE_INPUT =
  "h-auto cursor-pointer py-2 file:mr-3 file:cursor-pointer file:rounded-control file:border-0 file:bg-green-50 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-green-500";
const ORDINALS = ["1.ª", "2.ª", "3.ª", "4.ª"];

const sedeOptions = VENUES.map((venue) => ({ value: venue.slug, label: venue.name }));
const areaOptions = roles.map((role) => ({ value: role.id, label: role.title }));

/**
 * Lista de elecciones ordenadas sin huecos: se muestra un select por cada elegida más uno vacío (hasta `max`).
 * Vaciar uno corre los siguientes; cada select deja fuera lo ya elegido en los otros.
 */
const useRankedPicks = (max: number) => {
  const [picks, setPicks] = useState<string[]>([]);
  const change = (index: number, value: string) =>
    setPicks((current) =>
      value
        ? Object.assign([...current], { [index]: value })
        : current.filter((_, i) => i !== index),
    );
  const slots = Math.min(picks.length + 1, max);
  return { picks, change, slots };
};

const photoProblem = (file: File) => {
  if (!(photo.accept as readonly string[]).includes(file.type)) return "La foto debe ser JPG o PNG.";
  if (file.size > photo.maxBytes) return `La foto pesa más de ${photo.maxBytes / (1024 * 1024)} MB.`;
  return undefined;
};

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
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string>();
  const sedes = useRankedPicks(MAX_SEDES);
  const areas = useRankedPicks(MAX_AREAS);
  const [sentName, setSentName] = useState<string | null>(null);
  const confirmationRef = useRef<HTMLHeadingElement>(null);

  const age = birthDate ? ageFrom(birthDate) : null;
  const tooYoung = age !== null && age < minAge;
  const isMinor = age !== null && age >= minAge && age < 18;

  // La vista previa es un object URL: se libera al cambiar de foto y al salir.
  useEffect(() => () => {
    if (photoUrl) URL.revokeObjectURL(photoUrl);
  }, [photoUrl]);

  const onPhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    const problem = file ? photoProblem(file) : undefined;
    if (!file || problem) {
      event.target.value = "";
      setPhotoUrl(null);
      setPhotoError(problem);
      return;
    }
    setPhotoError(undefined);
    setPhotoUrl(URL.createObjectURL(file));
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
        <legend className="pb-4 text-lg leading-6 font-bold text-neutral-900">Foto y documentos</legend>
        <Field
          label="Foto tipo documento (JPG o PNG, máx. 2 MB)"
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
        <p className="text-sm leading-5 text-neutral-600">
          Documentos adicionales (campos de demostración: el comité organizador definirá los definitivos).
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {committeeDocuments.map((doc) => (
            <Field key={doc.id} label={`${doc.label} (demo)`} htmlFor={doc.id}>
              <TextInput id={doc.id} name={doc.id} type="file" accept="image/*,application/pdf" className={FILE_INPUT} />
            </Field>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="pb-4 text-lg leading-6 font-bold text-neutral-900">Voluntariado</legend>
        <p className="text-sm leading-5 text-neutral-600">
          Elige hasta {MAX_AREAS} áreas, de mayor a menor preferencia.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: areas.slots }, (_, i) => (
            <Field key={i} label={`${ORDINALS[i]} área de preferencia`} htmlFor={`area${i + 1}`} required={i === 0}>
              <Select
                id={`area${i + 1}`}
                name={`area${i + 1}`}
                required={i === 0}
                placeholder={i === 0 ? "Selecciona un área" : "Opcional"}
                value={areas.picks[i] ?? ""}
                onChange={(e) => areas.change(i, e.target.value)}
                options={areaOptions.filter((o) => o.value === areas.picks[i] || !areas.picks.includes(o.value))}
              />
            </Field>
          ))}
        </div>

        <p className="pt-2 text-sm leading-5 text-neutral-600">
          Elige hasta {MAX_SEDES} sedes; la primera es tu favorita.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: sedes.slots }, (_, i) => (
            <Field key={i} label={`${ORDINALS[i]} sede de preferencia`} htmlFor={`sede${i + 1}`} required={i === 0}>
              <Select
                id={`sede${i + 1}`}
                name={`sede${i + 1}`}
                required={i === 0}
                placeholder={i === 0 ? "Selecciona una sede" : "Opcional"}
                value={sedes.picks[i] ?? ""}
                onChange={(e) => sedes.change(i, e.target.value)}
                options={sedeOptions.filter((o) => o.value === sedes.picks[i] || !sedes.picks.includes(o.value))}
              />
            </Field>
          ))}
        </div>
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
