"use client";

import { ChevronRight, LoaderCircle } from "lucide-react";
import { useLinkStatus } from "next/link";
import { cn } from "@/lib/utils";

/**
 * Flecha de un enlace que gira mientras su navegación está en curso. Va dentro de
 * un `Link` de next/link; mismo tamaño en los dos estados para no mover la fila.
 */
export const LinkPendingChevron = ({ className }: { className?: string }) => {
  const { pending } = useLinkStatus();
  return pending ? (
    <LoaderCircle aria-hidden className={cn("size-4 animate-spin motion-reduce:animate-none", className)} />
  ) : (
    <ChevronRight aria-hidden className={cn("size-4", className)} />
  );
};
