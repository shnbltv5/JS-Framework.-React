// The user's own document: users/{uid}. It keeps the gold earned on expeditions.
import { doc } from "firebase/firestore";
import { db } from "../firebase.js";
import { readDocument } from "./firestoreHelpers.js";

/**
 * @typedef {Object} Profile  — Firestore: users/{uid}
 * @property {number} gold  gold earned on expeditions (starts at 0)
 */

export function profileRef(uid) {
  return doc(db, "users", uid);
}

/** @returns {Promise<Profile>} a new user has no document yet -> 0 gold */
export async function getProfile(uid) {
  const profile = await readDocument(profileRef(uid));
  return { gold: profile?.gold ?? 0 };
}
