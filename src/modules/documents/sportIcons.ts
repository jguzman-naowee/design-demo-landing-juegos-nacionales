import { Crosshair, File } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import {
  ActividadesSubAcuaticasIcon,
  AjedrezIcon,
  AtletismoIcon,
  BadmintonIcon,
  BalonManoIcon,
  BaloncestoIcon,
  BaloncestoX3Icon,
  BeisbolIcon,
  BowlingIcon,
  BoxeoIcon,
  CanotajeIcon,
  CiclismoIcon,
  EcuestreIcon,
  EsgrimaIcon,
  EsquiNauticoIcon,
  FutbolIcon,
  FutbolSalaIcon,
  FutbolSalonIcon,
  GimnasiaIcon,
  GolfIcon,
  JudoIcon,
  KarateIcon,
  LevantamientoDePesasIcon,
  NatacionIcon,
  PatinajeIcon,
  PorrismoIcon,
  RugbyIcon,
  SkateboardingIcon,
  SofbolIcon,
  SurfIcon,
  TaekwondoIcon,
  TejoIcon,
  TenisDeMesaIcon,
  TenisIcon,
  TiroConArcoIcon,
  TriatlonIcon,
  VelaIcon,
  VoleibolIcon,
} from "@/components/UX-UI/icons/sports";

/**
 * Icono de cada deporte convocado, para la lista de instructivos (HU-CO-07).
 *
 * Son los pictogramas propios de los Juegos (`components/UX-UI/icons/sports`),
 * que es como se dibuja un evento deportivo. El pack trae 43 piezas para los 52
 * deportes de la entrega, así que la lista se reparte en tres:
 *
 * 1. Los que tienen su pictograma exacto, que son la mayoría.
 * 2. Los que comparten el de su familia porque el pack no distingue variantes:
 *    los cinco ciclismos son el mismo dibujo, y las cuatro natación también.
 * 3. Uno solo que el pack todavía no cubre —tiro deportivo— y se queda con un
 *    icono de interfaz de `lucide`, marcado abajo. El día que llegue se cambia
 *    la línea y ya.
 *
 * La clave es el slug del deporte, el mismo que nombra su PDF.
 */
export const SPORT_ICONS: Record<
  string,
  ComponentType<SVGProps<SVGSVGElement>>
> = {
  // ── Con pictograma propio ───────────────────────────────────────────────
  "actividades-subacuaticas": ActividadesSubAcuaticasIcon,
  ajedrez: AjedrezIcon,
  atletismo: AtletismoIcon,
  badminton: BadmintonIcon,
  "baloncesto-3x3": BaloncestoX3Icon,
  "baloncesto-5x5": BaloncestoIcon,
  balonmano: BalonManoIcon,
  beisbol: BeisbolIcon,
  bowling: BowlingIcon,
  boxeo: BoxeoIcon,
  ecuestre: EcuestreIcon,
  esgrima: EsgrimaIcon,
  "esqui-nautico": EsquiNauticoIcon,
  futbol: FutbolIcon,
  "futbol-sala": FutbolSalaIcon,
  "futbol-salon": FutbolSalonIcon,
  gimnasia: GimnasiaIcon,
  golf: GolfIcon,
  judo: JudoIcon,
  "karate-do": KarateIcon,
  "levantamiento-pesas": LevantamientoDePesasIcon,
  "patinaje-skateboarding": SkateboardingIcon,
  porrismo: PorrismoIcon,
  rugby: RugbyIcon,
  sofbol: SofbolIcon,
  surf: SurfIcon,
  taekwondo: TaekwondoIcon,
  tejo: TejoIcon,
  tenis: TenisIcon,
  "tenis-mesa": TenisDeMesaIcon,
  "tiro-con-arco": TiroConArcoIcon,
  triatlon: TriatlonIcon,
  vela: VelaIcon,
  "voleibol-coliseo": VoleibolIcon,

  // ── Comparten el de su familia ──────────────────────────────────────────
  // El pack trae un dibujo por deporte, no por modalidad. Repetirlo es correcto:
  // las cinco bicicletas SON el mismo deporte con cinco recorridos.
  "canotaje-slalom-y-kayak-cross": CanotajeIcon,
  "canotaje-velocidad": CanotajeIcon,
  "ciclismo-BMX": CiclismoIcon,
  "ciclismo-BMX-freestyle": CiclismoIcon,
  "ciclismo-MTB": CiclismoIcon,
  "ciclismo-pista": CiclismoIcon,
  "ciclismo-ruta": CiclismoIcon,
  "natacion-aguas-abiertas": NatacionIcon,
  "natacion-artistica": NatacionIcon,
  "natacion-carreras": NatacionIcon,
  "natacion-clavados": NatacionIcon,
  "patinaje-artistico": PatinajeIcon,
  "patinaje-velocidad": PatinajeIcon,
  "polo-acuatico": NatacionIcon,
  "voleibol-playa": VoleibolIcon,
  // Hapkido es coreano y de proyecciones, como el judo: de lo que hay en el
  // pack, es el dibujo que menos miente.
  hapkido: JudoIcon,
  // Squash es raqueta y pared; el pack no lo trae y el tenis es su pariente.
  squash: TenisIcon,

  // ── Pendiente de pictograma ─────────────────────────────────────────────
  // El único que falta. Lleva un icono de interfaz de `lucide`, que se nota al
  // lado de los demás: es de línea y no silueta. Ojo al pedirlo: el pack ya
  // trae `tiro con arco`, y este es el otro, el de armas.
  "tiro-deportivo": Crosshair,
};

/**
 * Icono de un documento por su deporte. Sin deporte —boletines, formularios— o
 * con un slug que no esté en el mapa, cae al icono genérico de archivo, que es
 * el que llevaba la lista entera hasta ahora.
 */
export const sportIcon = (slug?: string) =>
  (slug && SPORT_ICONS[slug]) || File;
