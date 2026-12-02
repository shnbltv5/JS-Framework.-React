import { createSelector } from "@reduxjs/toolkit";

export const selectHeroesState = (state) => state.heroes;
export const selectHeroes = (state) => state.heroes.items;

export const selectHeroById = (state, id) => state.heroes.items.find((hero) => hero.id === id) ?? null;

// Memoized: a new array only when the list of heroes changes
export const selectReadyHeroes = createSelector([selectHeroes], (heroes) =>
  heroes.filter((hero) => hero.status === "ready"),
);
