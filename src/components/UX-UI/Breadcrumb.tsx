import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { getT } from "@/i18n/server";

export interface BreadcrumbItem {
  label: string;
  /** Sin `href` es el nivel actual: se pinta como texto, no como enlace. */
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
  /** `inverse`: blanco sobre foto u oscuro (encabezado de página). */
  tone?: "default" | "inverse";
}

/**
 * Migas de pan. Un `<ol>` porque el orden es la información: dice en qué nivel
 * estás y cómo subir.
 *
 * El último nivel no es enlace —navegar a donde ya estás no hace nada— y lleva
 * `aria-current="page"`.
 */
export const Breadcrumb = async ({ items, className, tone = "default" }: BreadcrumbProps) => {
  const t = await getT();
  const inverse = tone === "inverse";

  return (
  <nav aria-label={t("breadcrumb.label")} className={className}>
    <ol className="flex flex-wrap items-center gap-2">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <li key={item.label} className="flex items-center gap-2">
            {item.href && !isLast ? (
              <Link
                href={item.href}
                className={cn(
                  "relative text-sm leading-[18px] font-semibold hover:underline after:absolute after:inset-x-0 after:-inset-y-3.5 after:content-['']",
                  // El anillo de foco global es azul y sobre el velo no llega a 3:1.
                  inverse ? "text-white focus-visible:outline-white" : "text-neutral-900",
                )}
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current={isLast ? "page" : undefined}
                className={cn(
                  "text-sm leading-[18px]",
                  inverse
                    ? cn("text-white", isLast ? "font-extrabold" : "font-semibold")
                    : cn("font-semibold", isLast ? "text-green-500" : "text-neutral-900"),
                )}
              >
                {item.label}
              </span>
            )}

            {!isLast && (
              <ChevronRight
                aria-hidden
                className={cn("size-4 shrink-0", inverse ? "text-white" : "text-neutral-900")}
              />
            )}
          </li>
        );
      })}
    </ol>
  </nav>
  );
};
