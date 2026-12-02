// Favorites of a guest (not logged in) are kept in localStorage on this device.
// After login they are moved to Firestore (see mergeGuestFavorites in favoritesApi.js).
// Functions return Promises, so they look the same as the Firestore functions.
const STORAGE_KEY = "guild-quest-board:guest-favorites:v1";

function read() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
  } catch {
    return []; // broken data: start with an empty list
  }
}

function write(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export async function getGuestFavorites() {
  return read();
}

export async function saveGuestFavorite(favorite) {
  write([favorite, ...read().filter((f) => f.questId !== favorite.questId)]);
  return favorite;
}

export async function updateGuestFavorite(questId, changes) {
  const items = read().map((f) => (f.questId === questId ? { ...f, ...changes } : f));
  write(items);
  return items.find((f) => f.questId === questId);
}

export async function removeGuestFavorite(questId) {
  write(read().filter((f) => f.questId !== questId));
  return questId;
}

export function clearGuestFavorites() {
  localStorage.removeItem(STORAGE_KEY);
}
