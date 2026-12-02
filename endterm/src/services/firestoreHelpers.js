// Small helpers shared by the Firestore services (heroes, missions, favorites, profile).
import { getDoc, getDocFromCache, getDocs, getDocsFromCache } from "firebase/firestore";
import { OfflineError } from "./errors.js";

const OFFLINE_SAVE = "You are offline. Changes can be saved when the connection is back.";

/**
 * Reads a whole collection.
 * Online -> from the server. Offline -> from the Firestore copy in IndexedDB,
 * so heroes and favorites that were loaded before are still shown.
 * @returns {Promise<{ items: Array<Object>, fromCache: boolean }>}
 */
export async function readCollection(ref) {
  const snapshot = navigator.onLine ? await getDocs(ref) : await getDocsFromCache(ref);
  return {
    items: snapshot.docs.map((d) => ({ id: d.id, ...d.data() })),
    fromCache: snapshot.metadata.fromCache,
  };
}

/** Reads one document. Returns null when it does not exist. */
export async function readDocument(ref) {
  if (!navigator.onLine) {
    try {
      const cached = await getDocFromCache(ref);
      return cached.exists() ? { id: cached.id, ...cached.data() } : null;
    } catch {
      throw new OfflineError("You are offline and this data is not saved on this device yet.");
    }
  }
  const snapshot = await getDoc(ref);
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
}

/**
 * Firestore would keep an offline write in a queue and its Promise would not finish
 * until the internet is back. So writes are allowed only online, and the user sees why.
 */
export function requireOnline() {
  if (!navigator.onLine) throw new OfflineError(OFFLINE_SAVE);
}
