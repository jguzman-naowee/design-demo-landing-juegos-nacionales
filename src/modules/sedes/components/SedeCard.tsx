import { MapPin, Trophy } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import type { Venue as Sede } from "../data";
import { photoOf, regionOf, stagesOfSede, toBubble } from "../model";
import { sportsOfSede } from "../sports";
import { SportBubbles } from "./SportBubbles";

const HREF = (slug: string) => `/sedes/${slug}`;

/** Contador sencillo: icono y cifra. El texto va solo para lectores de pantalla. */
const CountBadge = ({ icon: Icon, value, label }: { icon: typeof MapPin; value: number; label: string }) => (
  <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2.5 py-1 text-sm font-extrabold text-ink">
    <Icon aria-hidden className="size-4 text-ink-soft" />
    {value}
    <span className="sr-only">{label}</span>
  </span>
);

/**
 * Tarjeta de sede del listado, en tres variantes según su nivel: la principal es
 * grande y con los nombres de sus escenarios; la subsede, compacta; la alterna
 * lleva el único deporte que la justifica.
 */
export const SedeCard = async ({ sede }: { sede: Sede }) => {
  const t = await getT();
  const stages = stagesOfSede(sede.slug);
  const sports = sportsOfSede(sede.slug);
  const region = regionOf(sede);
  const principal = sede.level === "principal";
  const stageLabel = t(stages.length === 1 ? "sedes.stageOne" : "sedes.stageOther", { count: stages.length });

  return (
    <article
      className={cn(
        "relative flex h-full flex-col overflow-hidden rounded-container border border-border-soft bg-surface shadow-[0_4px_16px_rgba(24,30,71,0.07)] transition-shadow hover:shadow-[0_8px_24px_rgba(24,30,71,0.14)] motion-reduce:transition-none",
        !principal && "max-sm:flex-row",
      )}
    >
      {/* Subsedes y alternas: foto de 96px al lado en móvil, para no repetir 13 fotos de 150px. */}
      <div className={cn("relative bg-surface-muted", principal ? "h-42" : "h-37.5 max-sm:h-auto max-sm:w-24 max-sm:flex-none")}>
        <Image
          src={photoOf(sede.slug)}
          alt=""
          fill
          sizes={principal ? "(min-width: 1024px) 600px, 90vw" : "(min-width: 1024px) 300px, 90vw"}
          className="object-cover"
        />
      </div>

      <div className={cn("flex flex-1 flex-col gap-3.5", principal ? "p-5 pb-6" : "p-5 max-sm:min-w-0 max-sm:p-3")}>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3
              className={cn(
                "font-black tracking-tight text-ink",
                principal ? "text-3xl leading-8" : "text-xl leading-6",
              )}
            >
              <Link
                href={HREF(sede.slug)}
                // Toda la tarjeta es el enlace: el `::after` cubre la tarjeta; lo interactivo de dentro va por encima.
                className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {sede.name}
              </Link>
            </h3>
            {region && (
              <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-neutral-600">
                <Image
                  src={`/images/delegaciones/${region.flag}.png`}
                  alt=""
                  width={28}
                  height={18}
                  className="h-4.5 w-7 rounded-[3px] border border-border-soft object-cover"
                />
                {region.name}
                {!principal && <CountBadge icon={MapPin} value={stages.length} label={stageLabel} />}
              </p>
            )}
          </div>
          {principal && (
            <div className="flex flex-none gap-2">
              <CountBadge icon={MapPin} value={stages.length} label={t("sedes.stages")} />
              <CountBadge icon={Trophy} value={sports.length} label={t("sedes.sports")} />
            </div>
          )}
        </div>

        {principal && stages.length > 0 && (
          <p className="text-sm text-neutral-600">{stages.map((stage) => stage.name).join(" · ")}</p>
        )}

        {sede.level === "alterna" && sports.length === 1 ? (
          <div className="flex items-center gap-2">
            <span className="relative z-10"><SportBubbles sports={sports.map(toBubble).slice(0, 1)} name={sede.name} /></span>
            <span className="text-sm font-bold text-ink-soft">{t("sedes.onlySport", { sport: sports[0].name })}</span>
          </div>
        ) : sports.length > 0 ? (
          <div className="relative z-10">
            <SportBubbles sports={sports.map(toBubble)} name={sede.name} max={principal ? 8 : 4} />
          </div>
        ) : (
          <p className="text-sm font-bold text-ink-soft">{t("sedes.sportsPending")}</p>
        )}
      </div>
    </article>
  );
};
