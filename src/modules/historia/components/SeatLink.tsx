"use client";

import { ArrowDown } from "lucide-react";
import { Button } from "@/components/UX-UI/Button";

/** Lleva a la línea del tiempo y mueve el riel a la última estación (2027). */
export const SeatLink = ({ label }: { label: string }) => (
  <Button
    href="#linea-del-tiempo-2027"
    variant="success"
    size="lg"
    className="group shrink-0"
    onClick={(event) => {
      // Con el hash ya puesto el navegador no desplaza: se hace a mano, siempre.
      event.preventDefault();
      history.replaceState(null, "", "#linea-del-tiempo-2027");
      document
        .getElementById("linea-del-tiempo-2027")
        ?.scrollIntoView({ behavior: "smooth" });
      window.dispatchEvent(new Event("historia:ir-a-ultimo"));
    }}
  >
    {label}
    <ArrowDown
      aria-hidden
      className="size-5 transition-transform duration-200 group-hover:translate-y-0.5"
    />
  </Button>
);
