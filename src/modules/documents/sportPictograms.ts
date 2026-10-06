/**
 * Pictograma a color de cada deporte, para la vista de pictogramas de
 * `/deportes`. Son los PNG de `public/images/pictogramas/`, exportados de la
 * carpeta «Pictogramas en alta» y reducidos de 2000 a 400 px: la tarjeta los
 * pinta a ~100 px y el original pesaba 750 KB cada uno.
 *
 * Distinto de `sportIcons`, que son los SVG de una tinta de la lista de manuales.
 *
 * La clave es el slug del deporte. El pack trae un dibujo por deporte y algunas
 * modalidades; donde no hay uno propio se comparte el de la familia: los cinco
 * ciclismos, natación de carreras y aguas abiertas, polo acuático y
 * patinaje de velocidad. Canotaje slalom, clavados, natación artística,
 * patinaje artístico y skateboarding sí tienen el suyo.
 *
 * `futbol-sala` toma el de fútbol de salón porque el pack no distingue las dos
 * modalidades; si diseño entrega uno propio se cambia la línea.
 */
const FILE_BY_SPORT: Record<string, string> = {
  "actividades-subacuaticas": "actividades-subacuaticas",
  ajedrez: "ajedrez",
  atletismo: "atletismo",
  badminton: "badminton",
  "baloncesto-3x3": "baloncesto",
  "baloncesto-5x5": "baloncesto",
  balonmano: "balonmano",
  beisbol: "beisbol",
  bowling: "bowling",
  boxeo: "boxeo",
  "canotaje-slalom-y-kayak-cross": "canotaje-slalom-y-kayak-cross",
  "canotaje-velocidad": "canotaje",
  "ciclismo-BMX": "ciclismo",
  "ciclismo-BMX-freestyle": "ciclismo",
  "ciclismo-MTB": "ciclismo",
  "ciclismo-pista": "ciclismo",
  "ciclismo-ruta": "ciclismo",
  ecuestre: "ecuestre",
  esgrima: "esgrima",
  "esqui-nautico": "esqui-nautico",
  futbol: "futbol",
  "futbol-sala": "futbol-de-salon",
  "futbol-salon": "futbol-de-salon",
  gimnasia: "gimnasia",
  golf: "golf",
  hapkido: "hapkido",
  judo: "judo",
  "karate-do": "karate",
  "levantamiento-pesas": "levantamiento-de-pesas",
  "natacion-aguas-abiertas": "natacion",
  "natacion-artistica": "natacion-artistica",
  "natacion-carreras": "natacion",
  "natacion-clavados": "natacion-clavados",
  "patinaje-artistico": "patinaje-artistico",
  "patinaje-skateboarding": "skateboarding",
  "patinaje-velocidad": "patinaje",
  "polo-acuatico": "natacion",
  porrismo: "porrismo-exhibicion",
  rugby: "rugby-siete",
  sofbol: "softbol",
  squash: "squash",
  surf: "surf",
  taekwondo: "taekwondo",
  tejo: "tejo",
  tenis: "tenis-de-campo",
  "tenis-mesa": "tenis-de-mesa",
  "tiro-con-arco": "tiro-con-arco",
  "tiro-deportivo": "tiro-deportivo",
  triatlon: "triatlon",
  vela: "vela",
  "voleibol-coliseo": "voleibol",
  "voleibol-playa": "voleibol",
};

/** Ruta del pictograma de un deporte, o `undefined` si no hay. */
export const sportPictogram = (slug?: string) => {
  const file = slug && FILE_BY_SPORT[slug];
  return file ? `/images/pictogramas/${file}.png` : undefined;
};
