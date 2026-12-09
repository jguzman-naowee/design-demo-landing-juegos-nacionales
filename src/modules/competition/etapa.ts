import { CURRENT_DAY, FINAL_DAYS, FINAL_START_DATE } from "./constants";

// Seguro para el navegador: no importa el modelo de ejemplo, solo constantes.

/** Momento del evento en que se pinta el sitio. `sin-contenido` es el sitio aún sin nada cargado. */
export const ETAPAS = ["sin-contenido", "antes", "en-juego", "despues"] as const;
export type Etapa = (typeof ETAPAS)[number];

/** Con la demo, la que se ve si el marco no manda otra (`?hoy=`). */
export const ETAPA_DEMO: Etapa = "en-juego";

/** Prefijo `jn2027.`: es el `almacen` que el marco borra en «Restablecer». */
export const ETAPA_STORAGE_KEY = "jn2027.etapa";
export const ETAPA_PARAM = "hoy";

export const esEtapa = (valor: unknown): valor is Etapa => ETAPAS.includes(valor as Etapa);

/** Último día de competencia ya jugado: 0 es nada jugado y `FINAL_DAYS + 1` es todo terminado. */
export const diaDeEtapa = (etapa: Etapa): number =>
  etapa === "en-juego" ? CURRENT_DAY : etapa === "despues" ? FINAL_DAYS + 1 : 0;

const sumarDias = (fecha: string, dias: number): string => {
  const d = new Date(`${fecha}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
};

/** «Hoy» de cada etapa, un solo reloj para cronograma, voluntarios y competencia. */
// Sin contenido es el sitio de hoy: su «hoy» es la fecha real en Colombia (UTC-5).
export const hoyReal = () => new Date(Date.now() - 5 * 36e5).toISOString().slice(0, 10);

export const hoyDeEtapa = (etapa: Etapa): string =>
  etapa === "sin-contenido" ? hoyReal()
  : etapa === "antes" ? sumarDias(FINAL_START_DATE, -30)
  : etapa === "en-juego" ? sumarDias(FINAL_START_DATE, CURRENT_DAY - 1)
  : sumarDias(FINAL_START_DATE, FINAL_DAYS + 6);

/**
 * Regla de producción: la etapa sale de la fecha y de lo cargado, nadie la activa.
 * Sin programación es `sin-contenido`; el `?hoy=` de la demo solo la sustituye.
 */
export const etapaDe = (hoy: string, programa: { inicio: string; fin: string } | null): Etapa =>
  !programa ? "sin-contenido" : hoy < programa.inicio ? "antes" : hoy <= programa.fin ? "en-juego" : "despues";

// En producción (`NEXT_PUBLIC_ETAPA_AUTO=1`) sin `?hoy=` la etapa sale de la fecha con `etapaDe`; la demo abre en `ETAPA_DEMO`.
const AUTO = process.env.NEXT_PUBLIC_ETAPA_AUTO === "1";
const PROGRAMA = { inicio: FINAL_START_DATE, fin: sumarDias(FINAL_START_DATE, FINAL_DAYS - 1) };

/** Script previo a la pintura: fija `<html data-etapa>` para que el CSS elija sin parpadeo. */
export const ETAPA_SCRIPT = `(()=>{var d=document.documentElement,V=${JSON.stringify(ETAPAS)},K=${JSON.stringify(ETAPA_STORAGE_KEY)},e;try{var q=new URLSearchParams(location.search).get(${JSON.stringify(ETAPA_PARAM)}),g=sessionStorage.getItem(K);if(V.indexOf(q)>=0){e=q;sessionStorage.setItem(K,e)}else if(V.indexOf(g)>=0)e=g}catch(x){}if(!e){${
  AUTO
    ? `var t=new Date(Date.now()-5*36e5).toISOString().slice(0,10);e=t<${JSON.stringify(PROGRAMA.inicio)}?"antes":t<=${JSON.stringify(PROGRAMA.fin)}?"en-juego":"despues"`
    : `e=${JSON.stringify(ETAPA_DEMO)}`
}}d.dataset.etapa=e})()`;
