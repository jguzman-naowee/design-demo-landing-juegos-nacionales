"use client";

import { Search, X } from "lucide-react";
import { useState } from "react";
import { Accordion } from "@/components/UX-UI/Accordion";
import { RichText } from "@/components/UX-UI/RichText";
import type { Faq } from "@/content/types";
import { EmptyState } from "@/shared/components/EmptyState";
import { useT } from "@/i18n/LocaleProvider";

/** Búsqueda insensible a mayúsculas y tildes. */
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** Texto plano de una respuesta, para poder buscar dentro de ella. */
const answerText = (faq: Faq) =>
  faq.answer.format === "plain" ? faq.answer.paragraphs.join(" ") : "";

/**
 * Preguntas frecuentes con buscador.
 *
 * El filtrado es en cliente, a diferencia del listado de noticias: las preguntas
 * llegan todas en una sola respuesta —son pocas y no se paginan—, así que buscar
 * en el servidor solo añadiría una ida y vuelta por pulsación. Si algún día son
 * cientos, el filtro se mueve al contrato de contenido.
 *
 * Se busca también dentro de las respuestas: quien no conoce el término exacto de
 * la pregunta suele recordar una palabra del contenido.
 */
export const FaqList = ({ faqs }: { faqs: Faq[] }) => {
  const t = useT();
  const [query, setQuery] = useState("");

  const needle = normalize(query.trim());
  const filtered = needle
    ? faqs.filter((faq) =>
        normalize(`${faq.question} ${answerText(faq)}`).includes(needle),
      )
    : faqs;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex h-12 items-center gap-2 rounded-full border border-border-field bg-surface px-3 py-2 focus-within:border-neutral-900">
        <Search aria-hidden className="size-6 shrink-0 text-neutral-600" />

        <input
          type="search"
          aria-label={t("support.faqSearch")}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("support.faqSearchPlaceholder")}
          className="min-w-0 flex-1 bg-transparent text-sm leading-[18px] text-neutral-900 outline-none placeholder:text-neutral-600"
        />

        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label={t("action.clearSearch")}
            className="flex size-6 shrink-0 items-center justify-center rounded-full text-neutral-600 hover:text-neutral-900"
          >
            <X aria-hidden className="size-4" />
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          message={
            faqs.length === 0
              ? t("support.faqEmpty")
              : t("support.faqNoMatch")
          }
        />
      ) : (
        <Accordion
          name="faq"
          numbered
          items={filtered.map((faq) => ({
            id: faq.id,
            title: faq.question,
            // 14/18 y contraste alto, como el resto del cuerpo de las respuestas
            // en el diseño.
            content: (
              <RichText
                value={faq.answer}
                tone="strong"
                size="sm"
                className="gap-2"
              />
            ),
          }))}
        />
      )}
    </div>
  );
};
