// The game rules of an expedition: pure functions, no React, no Redux, no Firebase.
// The same input always gives the same result, so they are easy to explain and to test.
import {
  DAY_MS,
  HERO_CLASSES,
  MAX_LEVEL,
  REST_MS,
  TRAIN_COST_PER_LEVEL,
  XP_PER_LEVEL,
} from "../../constants.js";

const BASE_CHANCE = 0.5;
const CHANCE_PER_POWER = 0.07;
const CLERIC_BONUS = 0.1;
const MIN_CHANCE = 0.1;
const MAX_CHANCE = 0.95;

/** Power of one hero in a region: level + 2 when the class is strong there. */
export function heroPower(hero, region) {
  const strong = HERO_CLASSES[hero.heroClass].strongIn.includes(region);
  return hero.level + (strong ? 2 : 0);
}

/**
 * Chance of success from 0.1 to 0.95.
 * The team needs 2 power for every star of difficulty: more power -> higher chance.
 */
export function successChance(heroes, quest) {
  if (heroes.length === 0) return 0;
  const power = heroes.reduce((sum, hero) => sum + heroPower(hero, quest.region), 0);
  const needed = quest.difficulty * 2;
  const hasCleric = heroes.some((hero) => hero.heroClass === "cleric");
  const chance = BASE_CHANCE + (power - needed) * CHANCE_PER_POWER + (hasCleric ? CLERIC_BONUS : 0);
  return Math.round(Math.min(MAX_CHANCE, Math.max(MIN_CHANCE, chance)) * 100) / 100;
}

/** How long the heroes are away (ms). */
export function missionDuration(quest) {
  return quest.durationDays * DAY_MS;
}

/** What the guild gets: victory -> the quest reward and a lot of XP, defeat -> a little XP. */
export function missionRewards(mission, outcome) {
  if (outcome === "success") {
    return { gold: mission.questReward, xp: mission.questDifficulty * 30 };
  }
  return { gold: 0, xp: 10 };
}

/** 100 XP = one level, level 10 is the maximum. */
export function levelFromXp(xp) {
  return Math.min(MAX_LEVEL, 1 + Math.floor(xp / XP_PER_LEVEL));
}

/** XP collected inside the current level, 0–99 (for the progress bar). */
export function xpInLevel(hero) {
  return hero.level >= MAX_LEVEL ? XP_PER_LEVEL : hero.xp % XP_PER_LEVEL;
}

/** How long the team rests after an expedition (ms). A cleric halves it. */
export function restTime(outcome, heroes) {
  const hasCleric = heroes.some((hero) => hero.heroClass === "cleric");
  return hasCleric ? REST_MS[outcome] / 2 : REST_MS[outcome];
}

/** "on-mission", "resting" or "ready" — resting is calculated from the time, not saved */
export function heroState(hero, now) {
  if (hero.status === "on-mission") return "on-mission";
  return (hero.restUntil ?? 0) > now ? "resting" : "ready";
}

/** Gold needed to train a hero once (+TRAIN_XP experience) */
export function trainCost(hero) {
  return hero.level * TRAIN_COST_PER_LEVEL;
}
