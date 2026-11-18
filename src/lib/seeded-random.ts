// LCG de Numerical Recipes: reproducible, para que SSR e hidratación coincidan.
export const makeRandom = (seed: number) => {
  let state = seed;
  return (max: number): number => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state % max;
  };
};
