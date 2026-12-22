// Contenido que el backend aún no entrega: va oculto y se muestra poniendo su clave en true.
export const MOSTRAR: Record<"venueLevel" | "venueClimate" | "venueInitials" | "sportReview", boolean> = {
  venueLevel: false, // principal / subsede / alterna y lo que se agrupa por ello
  venueClimate: false, // altura, presión y temperatura de la sede
  venueInitials: false, // siglas de la sede
  sportReview: true, // descripción, sistema de competencia y resumen del reglamento del deporte; visible con textos de ejemplo
};
