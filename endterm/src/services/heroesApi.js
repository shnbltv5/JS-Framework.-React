// Heroes of the guild (secondary entity, full CRUD). Firestore: users/{uid}/heroes/{heroId}
import { collection, deleteDoc, doc, increment, setDoc, updateDoc, writeBatch } from "firebase/firestore";
import { db } from "../firebase.js";
import { MAX_HEROES, MAX_LEVEL, TRAIN_XP } from "../constants.js";
import { levelFromXp, trainCost } from "../features/expeditions/expeditionRules.js";
import { validateHero } from "../features/heroes/heroRules.js";
import { NotFoundError, ValidationError } from "./errors.js";
import { readCollection, readDocument, requireOnline } from "./firestoreHelpers.js";
import { profileRef } from "./profileApi.js";

/**
 * @typedef {Object} Hero  — Firestore: users/{uid}/heroes/{id}
 * @property {string} id
 * @property {string} name         2–20 letters, unique in the guild
 * @property {"warrior"|"mage"|"ranger"|"cleric"} heroClass
 * @property {string} bio          up to 140 characters
 * @property {number} level        1–10, grows from xp
 * @property {number} xp           experience from expeditions
 * @property {"ready"|"on-mission"} status
 * @property {string|null} missionId  the expedition the hero is on
 * @property {number} restUntil    after an expedition the hero rests until this time (0 = never went)
 * @property {number} createdAt    Date.now() — a number, so Redux state stays plain data
 * @property {number} updatedAt
 */

export function heroesRef(uid) {
  return collection(db, "users", uid, "heroes");
}

export function heroRef(uid, id) {
  return doc(db, "users", uid, "heroes", id);
}

function checkForm(data) {
  const errors = validateHero(data);
  const first = Object.values(errors)[0];
  if (first) throw new ValidationError(first);
}

function checkUniqueName(heroes, name, exceptId) {
  const taken = heroes.some((h) => h.id !== exceptId && h.name.toLowerCase() === name.toLowerCase());
  if (taken) throw new ValidationError(`There is already a hero called ${name}.`);
}

/** @returns {Promise<{ items: Hero[], fromCache: boolean }>} oldest first */
export async function getHeroes(uid) {
  const { items, fromCache } = await readCollection(heroesRef(uid));
  return { items: items.sort((a, b) => a.createdAt - b.createdAt), fromCache };
}

/** @returns {Promise<Hero>} */
export async function createHero(uid, data) {
  requireOnline();
  checkForm(data);
  const name = data.name.trim();
  const { items } = await readCollection(heroesRef(uid));
  if (items.length >= MAX_HEROES) throw new ValidationError(`The guild hall has room for ${MAX_HEROES} heroes.`);
  checkUniqueName(items, name);

  const ref = doc(heroesRef(uid)); // new document with an automatic id
  const now = Date.now();
  const hero = {
    name,
    heroClass: data.heroClass,
    bio: data.bio.trim(),
    level: 1,
    xp: 0,
    status: "ready",
    missionId: null,
    restUntil: 0,
    createdAt: now,
    updatedAt: now,
  };
  await setDoc(ref, hero);
  return { id: ref.id, ...hero };
}

/** Changes name, class and bio. @returns {Promise<Hero>} */
export async function updateHero(uid, id, data) {
  requireOnline();
  checkForm(data);
  const name = data.name.trim();
  const { items } = await readCollection(heroesRef(uid));
  const hero = items.find((h) => h.id === id);
  if (!hero) throw new NotFoundError("This hero was not found. Maybe it was deleted.");
  checkUniqueName(items, name, id);

  const changes = { name, heroClass: data.heroClass, bio: data.bio.trim(), updatedAt: Date.now() };
  await updateDoc(heroRef(uid, id), changes);
  return { ...hero, ...changes };
}

/** A hero on an expedition cannot leave the guild. */
export async function deleteHero(uid, id) {
  requireOnline();
  const hero = await readDocument(heroRef(uid, id));
  if (!hero) throw new NotFoundError("This hero was not found. Maybe it was already deleted.");
  if (hero.status === "on-mission") {
    throw new ValidationError(`${hero.name} is on an expedition. Wait until the team comes back.`);
  }
  await deleteDoc(heroRef(uid, id));
  return id;
}

/**
 * Training in the guild hall: the user pays gold, the hero gets +50 XP.
 * Gold and XP are changed in one writeBatch, so gold is never lost without the XP.
 * @returns {Promise<{ hero: Hero, cost: number }>}
 */
export async function trainHero(uid, id) {
  requireOnline();
  const [hero, profile] = await Promise.all([readDocument(heroRef(uid, id)), readDocument(profileRef(uid))]);
  if (!hero) throw new NotFoundError("This hero was not found. Maybe it was deleted.");
  if (hero.status === "on-mission") throw new ValidationError(`${hero.name} is on an expedition.`);
  if (hero.level >= MAX_LEVEL) throw new ValidationError(`${hero.name} already has the maximum level.`);

  const cost = trainCost(hero);
  const gold = profile?.gold ?? 0;
  if (gold < cost) throw new ValidationError(`Training costs ${cost}g, but the guild has only ${gold}g.`);

  const xp = hero.xp + TRAIN_XP;
  const changes = { xp, level: levelFromXp(xp), updatedAt: Date.now() };
  const batch = writeBatch(db);
  batch.update(heroRef(uid, id), changes);
  batch.set(profileRef(uid), { gold: increment(-cost) }, { merge: true });
  await batch.commit();

  return { hero: { ...hero, ...changes }, cost };
}
