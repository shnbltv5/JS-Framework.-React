import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../context/AuthContext.jsx";
import {
  addFavorite,
  fetchFavorites,
  removeFavorite,
  updateFavoriteNote,
} from "../features/favorites/favoritesThunks.js";
import { selectFavoritesState } from "../features/favorites/favoritesSlice.js";
import { showToast } from "../features/toasts/toastsSlice.js";
import { uiStatus } from "../features/shared.js";

/** Favorite quests with notes. Works for guests (this device) and for logged-in users (account). */
export function useFavorites() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const { items, status, error, fromCache, savingId } = useSelector(selectFavoritesState);

  async function run(thunk, successText) {
    try {
      await dispatch(thunk).unwrap();
      if (successText) dispatch(showToast(successText));
      return true;
    } catch (err) {
      dispatch(showToast(err.message, "error"));
      return false;
    }
  }

  return {
    favorites: items,
    status: uiStatus(status),
    error,
    fromCache,
    savingId,
    isGuest: !uid,
    find: (questId) => items.find((f) => f.questId === questId) ?? null,
    add: (quest) => run(addFavorite({ uid, quest }), "Added to favorites."),
    remove: (questId) => run(removeFavorite({ uid, questId }), "Removed from favorites."),
    saveNote: (questId, note) => run(updateFavoriteNote({ uid, questId, note }), "Note saved."),
    retry: () => dispatch(fetchFavorites({ uid, force: true })),
  };
}
