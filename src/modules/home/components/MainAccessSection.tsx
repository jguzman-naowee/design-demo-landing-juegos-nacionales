import { BoxSelector } from "@/components/UX-UI/BoxSelector";
import { Container } from "@/components/UX-UI/Container";
import { ACCESSES } from "@/config/access";
import { getT } from "@/i18n/server";

/**
 * Accesos principales. Rejilla de tarjetas-enlace centrada bajo el banner.
 *
 * No usa `Section` porque esa envoltura alinea el encabezado a la izquierda y
 * aquí va centrado. El alto de 317px del diseño sale del contenido más el
 * padding vertical de 40px, así que no se fija: si mañana entra un séptimo
 * acceso, la sección crece en vez de recortar.
 *
 * La rejilla es de tres columnas en escritorio (dos filas de tres, como el
 * diseño), dos en tablet y una en móvil.
 */
export const MainAccessSection = async () => {
  const t = await getT();

  return (
  <section aria-labelledby="accesos-principales" className="bg-surface py-10">
    <Container className="flex flex-col items-center gap-10">
      <div className="flex max-w-282 flex-col items-center gap-4 text-center">
        <h2
          id="accesos-principales"
          className="font-display text-display-xs text-neutral-900"
        >
          {t("home.access.title")}
        </h2>
        <p className="text-base leading-6 text-neutral-600">
          {t("home.access.body")}
        </p>
      </div>

      <ul className="grid w-full grid-cols-1 justify-center gap-3 sm:grid-cols-2 lg:w-auto lg:grid-cols-3">
        {ACCESSES.map((access) => (
          <li key={access.href} className="lg:w-69.75">
            <BoxSelector
              label={t(access.labelKey)}
              href={access.href}
              icon={access.icon}
              tone={access.tone}
              className="w-full"
            />
          </li>
        ))}
      </ul>
    </Container>
  </section>
  );
};
