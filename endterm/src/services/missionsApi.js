// Expeditions: the business operation that connects quests and heroes.
// Firestore: users/{uid}/missions/{missionId}
//
// Start:  heroes -> "on-mission", a new mission document         (one writeBatch)
// Finish: mission -> success/failed, heroes -> "ready" + XP/level + rest time, gold -> profile (one writeBatch)
// A batch saves all documents together or nothing, so the data never ends up half-changed.
// The quest status itself lives in the quest API (services/service.js) and is changed by the thunks.
import { collection, doc, increment, writeBatch } from "firebase/firestore";
import { db } from "../firebase.js";
import { MAX_TEAM } from "../constants.js";
import { heroState, levelFromXp, missionDuration, missionRewards, restTime } from "../features/expeditions/expeditionRules.js";
import { NotFoundError, ValidationError } from "./errors.js";
import { readCollection, readDocument, requireOnline } from "./firestoreHelpers.js";
import { heroRef } from "./heroesApi.js";
import { profileRef } from "./profileApi.js";

/**
 * @typedef {Object} Mission  — Firestore: users/{uid}/missions/{id}
 * @property {string} id
 * @property {number} questId
 * @property {string} questTitle        copied from the quest, so the history stays readable
 * @property {string} region
 * @property {number} questDifficulty   1–5
 * @property {number} questReward       gold for a victory
 * @property {string[]} heroIds
 * @property {string[]} heroNames       copied, so the history works even after a hero is deleted
 * @property {number} chance            0.1–0.95, calculated when the team was sent
 * @property {number} startedAt
 * @property {number} endsAt            after this time the result can be collected
 * @property {"in-progress"|"success"|"failed"} status
 * @property {number|null} resolvedAt
 * @property {number} goldEarned
 * @property {number} xpEarned          XP for every hero of the team
 */

function missionsRef(uid) {
  return collection(db, "users", uid, "missions");
}

/** @returns {Promise<{ items: Mission[], fromCache: boolean }>} newest first */
export async function getMissions(uid) {
  const { items, fromCache } = await readCollection(missionsRef(uid));
  return { items: items.sort((a, b) => b.startedAt - a.startedAt), fromCache };
}

/** Reads the heroes again from Firestore: their status could change in another tab. */
async function loadTeam(uid, heroIds) {
  const heroes = await Promise.all(heroIds.map((id) => readDocument(heroRef(uid, id))));
  if (heroes.some((hero) => hero === null)) throw new NotFoundError("One of the heroes was not found.");
  return heroes;
}

/**
 * Sends a team on a quest.
 * @param {{ quest: Object, heroIds: string[], chance: number }} plan
 * @returns {Promise<{ mission: Mission, heroes: Hero[] }>}
 */
export async function startMission(uid, { quest, heroIds, chance }) {
  requireOnline();
  if (quest.status !== "open") throw new ValidationError("Only an open quest can get an expedition.");
  if (heroIds.length < 1 || heroIds.length > MAX_TEAM) {
    throw new ValidationError(`Choose from 1 to ${MAX_TEAM} heroes.`);
  }

  const heroes = await loadTeam(uid, heroIds);
  const now = Date.now();
  const busy = heroes.find((hero) => hero.status !== "ready");
  if (busy) throw new ValidationError(`${busy.name} is already on another expedition.`);
  const tired = heroes.find((hero) => heroState(hero, now) === "resting");
  if (tired) throw new ValidationError(`${tired.name} is still resting after the last expedition.`);

  const ref = doc(missionsRef(uid));
  const mission = {
    questId: quest.id,
    questTitle: quest.title,
    region: quest.region,
    questDifficulty: quest.difficulty,
    questReward: quest.reward,
    heroIds,
    heroNames: heroes.map((hero) => hero.name),
    chance,
    startedAt: now,
    endsAt: now + missionDuration(quest),
    status: "in-progress",
    resolvedAt: null,
    goldEarned: 0,
    xpEarned: 0,
  };

  const batch = writeBatch(db);
  batch.set(ref, mission);
  const updatedHeroes = heroes.map((hero) => {
    const changes = { status: "on-mission", missionId: ref.id, updatedAt: now };
    batch.update(heroRef(uid, hero.id), changes);
    return { ...hero, ...changes };
  });
  await batch.commit();

  return { mission: { id: ref.id, ...mission }, heroes: updatedHeroes };
}

/**
 * The team is back: saves the result, gives XP and gold.
 * @param {Mission} mission
 * @param {"success"|"failed"} outcome  the dice were rolled in the thunk
 * @returns {Promise<{ mission: Mission, heroes: Hero[], goldEarned: number }>}
 */
export async function finishMission(uid, mission, outcome) {
  requireOnline();
  if (mission.status !== "in-progress") throw new ValidationError("This expedition is already finished.");
  if (Date.now() < mission.endsAt) throw new ValidationError("The heroes are still on the road.");

  const { gold, xp } = missionRewards(mission, outcome);
  const now = Date.now();
  // A hero deleted in another tab is skipped (normally a hero on a mission cannot be deleted)
  const heroes = (await Promise.all(mission.heroIds.map((id) => readDocument(heroRef(uid, id))))).filter(Boolean);

  const batch = writeBatch(db);
  const missionChanges = { status: outcome, resolvedAt: now, goldEarned: gold, xpEarned: xp };
  batch.update(doc(missionsRef(uid), mission.id), missionChanges);

  const restUntil = now + restTime(outcome, heroes);
  const updatedHeroes = heroes.map((hero) => {
    const newXp = hero.xp + xp;
    const changes = {
      status: "ready",
      missionId: null,
      xp: newXp,
      level: levelFromXp(newXp),
      restUntil,
      updatedAt: now,
    };
    batch.update(heroRef(uid, hero.id), changes);
    return { ...hero, ...changes };
  });

  // increment adds to the number on the server; merge creates users/{uid} if it does not exist yet
  if (gold > 0) batch.set(profileRef(uid), { gold: increment(gold) }, { merge: true });
  await batch.commit();

  return { mission: { ...mission, ...missionChanges }, heroes: updatedHeroes, goldEarned: gold };
}
