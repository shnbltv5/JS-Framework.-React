import { createSelector } from "@reduxjs/toolkit";

export const selectExpeditionsState = (state) => state.expeditions;
const selectItems = (state) => state.expeditions.items;

export const selectActiveExpeditions = createSelector([selectItems], (items) =>
  items.filter((m) => m.status === "in-progress"),
);

export const selectFinishedExpeditions = createSelector([selectItems], (items) =>
  items.filter((m) => m.status !== "in-progress"),
);

/** The expedition that is on this quest right now (or null) */
export const selectActiveExpeditionForQuest = (state, questId) =>
  state.expeditions.items.find((m) => m.status === "in-progress" && m.questId === questId) ?? null;

/** All expeditions of one hero */
export const selectExpeditionsOfHero = createSelector([selectItems, (state, heroId) => heroId], (items, heroId) =>
  items.filter((m) => m.heroIds.includes(heroId)),
);

// Numbers for the profile and the dashboard
export const selectExpeditionStats = createSelector([selectItems], (items) => {
  const won = items.filter((m) => m.status === "success").length;
  const lost = items.filter((m) => m.status === "failed").length;
  const finished = won + lost;
  return {
    total: items.length,
    active: items.length - finished,
    won,
    lost,
    winRate: finished === 0 ? null : Math.round((won / finished) * 100),
    goldEarned: items.reduce((sum, m) => sum + m.goldEarned, 0),
  };
});
