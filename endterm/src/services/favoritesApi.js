// Favorite quests with a personal note.
// Logged in -> Firestore: users/{uid}/favorites/{questId} (the quest id is the document id,
// so one quest can be saved only once). Guest (uid = null) -> localStorage (guestFavorites.js).
import { collection, deleteDoc, doc, setDoc, updateDoc, writeBatch } from "firebase/firestore";
import { db } from "../firebase.js";
import { ValidationError } from "./errors.js";
import { readCollection, requireOnline } from "./firestoreHelpers.js";
import * as guest from "./guestFavorites.js";

export const NOTE_MAX = 200;

/**
 * @typedef {Object} Favorite  — Firestore: users/{uid}/favorites/{questId}
 * @property {number} questId
 * @property {string} title      quest title, so the list works without loading the quest
 * @property {string} region
 * @property {number} reward
 * @property {string} note       personal note, up to 200 characters
 * @property {number} addedAt
 * @property {number} updatedAt
 */

function favoritesRef(uid) {
  return collection(db, "users", uid, "favorites");
}

function favoriteRef(uid, questId) {
  return doc(db, "users", uid, "favorites", String(questId));
}

function checkNote(note) {
  if (note.trim().length > NOTE_MAX) throw new ValidationError(`A note can have at most ${NOTE_MAX} characters.`);
}

/** @returns {Promise<{ items: Favorite[], fromCache: boolean }>} newest first */
export async function getFavorites(uid) {
  if (!uid) return { items: await guest.getGuestFavorites(), fromCache: false };
  const { items, fromCache } = await readCollection(favoritesRef(uid));
  return {
    items: items.map(({ id, ...favorite }) => favorite).sort((a, b) => b.addedAt - a.addedAt),
    fromCache,
  };
}

/** @returns {Promise<Favorite>} */
export async function addFavorite(uid, quest) {
  const now = Date.now();
  const favorite = {
    questId: quest.id,
    title: quest.title,
    region: quest.region,
    reward: quest.reward,
    note: "",
    addedAt: now,
    updatedAt: now,
  };
  if (!uid) return guest.saveGuestFavorite(favorite);
  requireOnline();
  await setDoc(favoriteRef(uid, quest.id), favorite);
  return favorite;
}

/** @returns {Promise<{ questId: number, note: string, updatedAt: number }>} */
export async function updateNote(uid, questId, note) {
  checkNote(note);
  const changes = { note: note.trim(), updatedAt: Date.now() };
  if (!uid) await guest.updateGuestFavorite(questId, changes);
  else {
    requireOnline();
    await updateDoc(favoriteRef(uid, questId), changes);
  }
  return { questId, ...changes };
}

export async function removeFavorite(uid, questId) {
  if (!uid) return guest.removeGuestFavorite(questId);
  requireOnline();
  await deleteDoc(favoriteRef(uid, questId));
  return questId;
}

/**
 * After login: the favorites saved as a guest are copied to the account
 * (quests that are already in the account are not overwritten), then the guest list is cleared.
 * @returns {Promise<Favorite[]>} the favorites that were moved
 */
export async function mergeGuestFavorites(uid, accountFavorites) {
  const guestItems = await guest.getGuestFavorites();
  if (guestItems.length === 0 || !navigator.onLine) return [];

  const saved = new Set(accountFavorites.map((f) => f.questId));
  const newItems = guestItems.filter((f) => !saved.has(f.questId));
  if (newItems.length > 0) {
    const batch = writeBatch(db);
    newItems.forEach((favorite) => batch.set(favoriteRef(uid, favorite.questId), favorite));
    await batch.commit();
  }
  guest.clearGuestFavorites();
  return newItems;
}
