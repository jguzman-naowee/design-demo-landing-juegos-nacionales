import { makeRandom } from "@/lib/seeded-random";
import { DELEGATIONS, SPORTS_BY_ARRIVAL as SPORT_CATALOG, delegationIdOf } from "@/modules/competition/catalog";
import type { Athlete } from "./types";

// Datos 100 % inventados: nombres sintéticos, ninguna persona real. Se generan
// de forma determinista (sin Math.random) para que SSR e hidratación coincidan.
// Se reemplazan por la API de la suite cuando exista el endpoint público.

const DEPARTMENTS = DELEGATIONS.map((delegation) => delegation.name);

// Cuántos deportistas por delegación aporta cada deporte (ids del catálogo). Los
// que no están aquí llevan 1 si son individuales y 3 si son de conjunto.
const PER_DELEGATION: Record<string, number> = {
  atletismo: 3, "natacion-carreras": 3, "ciclismo-ruta": 2, futbol: 4,
  "baloncesto-5x5": 4, "voleibol-coliseo": 4,
};
const SPORTS = SPORT_CATALOG.map((sport) => ({
  id: sport.id,
  name: sport.name,
  perDelegation: PER_DELEGATION[sport.id] ?? (sport.kind === "team" ? 3 : 1),
}));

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

  for (const { id: sportId, name: sport, perDelegation } of SPORTS) {
    for (const department of DEPARTMENTS) {
      // No todas las delegaciones llevan todos los deportes: ~70 % participa.
      if (next(10) >= 7) continue;
      for (let i = 0; i < perDelegation; i += 1) {
        const gender = next(2) === 0 ? "Femenino" : "Masculino";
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
