import { makeRandom } from "@/lib/seeded-random";
import { DELEGATIONS, SPORTS_BY_ARRIVAL as SPORT_CATALOG, delegationIdOf } from "@/modules/competition/catalog";
import { FAVORITE_DELEGATION } from "@/modules/competition/constants";
import type { Athlete } from "./types";

// Datos 100 % inventados: nombres sintéticos, ninguna persona real. Se generan
// de forma determinista (sin Math.random) para que SSR e hidratación coincidan.
// Se reemplazan por la API de la suite cuando exista el endpoint público.

const DEPARTMENTS = DELEGATIONS.map((delegation) => delegation.name);

// Delegaciones que llevan cada deporte, por rama. Chico a propósito: cada ficha es
// una página del export estático; el mínimo de una prueba es 3 (4 en conjunto).
const DELEGATIONS_PER_POOL = { individual: 5, team: 4 } as const;
const GENDERS = ["Femenino", "Masculino"] as const;

// Clases funcionales de ejemplo, solo para los deportes paralímpicos.
const CLASSIFICATIONS: Record<string, string[]> = {
  "para-atletismo": ["T11", "T37", "T54", "F46"],
  "para-natacion": ["S6", "S9", "S11"],
  goalball: ["B1", "B2", "B3"],
  "voleibol-sentado": ["VS1", "VS2"],
};

export const FIRST_M = [
  "Mateo", "Santiago", "Samuel", "Julián", "Emilio", "Andrés", "Nicolás", "Tomás",
  "Simón", "Camilo", "Daniel", "Felipe", "Sebastián", "Esteban", "Kevin", "Brayan",
  "Iván", "Óscar", "Miguel Ángel", "Diego", "Jhon Édinson", "Cristian", "Juan David",
  "Luis Fernando", "Alejandro", "Gabriel", "Mauricio", "Wilmer", "Yeison", "Johan",
];
export const FIRST_F = [
  "Valentina", "Mariana", "Sofía", "Luciana", "Isabela", "Camila", "Daniela", "Salomé",
  "Antonella", "Gabriela", "Paula Andrea", "Juliana", "Laura Camila", "Natalia",
  "María Alejandra", "Luisa Fernanda", "Sara Lucía", "Ana María", "Isabella",
  "Manuela", "Karen", "Yuliana", "Leidy", "Michelle", "Sharon", "Lorena", "Tatiana",
  "Dayana", "Mónica", "Adriana",
];
export const SURNAMES = [
  "Ríos", "Mendoza", "Cárdenas", "Valencia", "Ospina", "Quintero", "Paternina", "Guerra",
  "Arango", "Lozano", "Barrios", "Cortés", "Tobón", "Urrego", "Salcedo", "Nieto",
  "Restrepo", "Mosquera", "Betancur", "Palacios", "Villa", "Duque", "Herrera", "Guzmán",
  "Contreras", "Sarmiento", "Peñaranda", "Cuadrado", "Torres", "Moreno", "Salas",
  "Vargas", "Zapata", "Ocampo", "Pineda", "Ramírez", "Acosta", "Bedoya", "Camargo", "Durán",
];

const build = (): Athlete[] => {
  const next = makeRandom(2027);
  const athletes: Athlete[] = [];
  const used = new Set<string>();

  const uniqueName = (gender: string): string => {
    const firsts = gender === "Femenino" ? FIRST_F : FIRST_M;
    for (;;) {
      const name = `${firsts[next(firsts.length)]} ${SURNAMES[next(SURNAMES.length)]} ${SURNAMES[next(SURNAMES.length)]}`;
      if (!used.has(name)) {
        used.add(name);
        return name;
      }
    }
  };

  // Cada cupo va a las delegaciones con menos deportistas: todas quedan parejas.
  const load = new Map(DEPARTMENTS.map((department) => [department, 0]));
  const seats = SPORT_CATALOG.reduce((sum, { kind }) => sum + 2 * DELEGATIONS_PER_POOL[kind], 0);
  const quota = Math.ceil(seats / DEPARTMENTS.length);
  // La favorita gasta su cupo en deportes individuales: son los que ya cerraron
  // finales en la foto, y sin esas medallas el medallero no tiene líder.
  const seeded = (department: string, kind: string) =>
    kind === "individual" && delegationIdOf(department) === FAVORITE_DELEGATION && load.get(department)! < quota;
  for (const { id: sportId, name: sport, kind } of SPORT_CATALOG) {
    for (const gender of GENDERS) {
      const picked = DEPARTMENTS.map((department) => ({ department, tie: next(1000) }))
        .sort(
          (a, b) =>
            Number(seeded(b.department, kind)) - Number(seeded(a.department, kind)) ||
            load.get(a.department)! - load.get(b.department)! ||
            a.tie - b.tie,
        )
        .slice(0, DELEGATIONS_PER_POOL[kind]);
      for (const { department } of picked) {
        load.set(department, load.get(department)! + 1);
        athletes.push({
          id: String(athletes.length + 1),
          name: uniqueName(gender),
          gender,
          department,
          delegationId: delegationIdOf(department),
          sport,
          sportId,
        });
      }
    }
  }
  // Alfabético, como un directorio: si no, la página 1 sería solo Ajedrez.
  return athletes
    .sort((a, b) => a.name.localeCompare(b.name, "es"))
    .map((athlete, index) => {
      // La clase sale del índice, sin tocar el generador: así los nombres no cambian.
      const classes = CLASSIFICATIONS[athlete.sportId];
      return {
        ...athlete,
        id: String(index + 1),
        ...(classes && { classification: classes[(index * 7) % classes.length] }),
      };
    });
};

export const ATHLETES: Athlete[] = build();
