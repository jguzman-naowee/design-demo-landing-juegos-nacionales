"use client";

import { PagePicker } from "@/shared/components/PagePicker";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";

/**
 * Paginador del directorio.
 *
 * Va separado de la barra de filtros porque en el diseño vive en la franja
 * superior de la tarjeta, encima del contenido. Comparte con los filtros el
 * mismo mecanismo: la página es un parámetro de la URL.
 */
export const AthletesPager = ({
  page,
  totalPages,
}: {
  page: number;
  totalPages: number;
}) => {
  const { set } = useUrlFilters();

  // Con una sola página el paginador sobra: "1 de 1" no informa de nada.
  if (totalPages <= 1) return null;

  return (
    <PagePicker
      page={page}
      totalPages={totalPages}
      onChange={(target) => set({ page: target === 1 ? "" : target })}
    />
  );
};
