// Favorite quests with notes — of the logged-in user or of the guest.
import { createSlice, isAnyOf } from "@reduxjs/toolkit";
import { addFavorite, fetchFavorites, removeFavorite, updateFavoriteNote } from "./favoritesThunks.js";
import { isForCurrentUser, sessionChanged } from "../session.js";

const initialState = {
  uid: null,
  items: [], // newest first
  status: "idle",
  error: null,
  fromCache: false,
  savingId: null, // quest id that is being added / changed / removed
};

const favoritesSlice = createSlice({
  name: "favorites",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Logout: the account favorites are forgotten, the guest list is loaded again
      .addCase(sessionChanged, (state, action) => {
        if (state.uid === action.payload) return state;
        return { ...initialState, uid: action.payload };
      })

      .addCase(fetchFavorites.pending, (state, action) => {
        if (isForCurrentUser(state, action)) state.status = "loading";
      })
      .addCase(fetchFavorites.fulfilled, (state, action) => {
        if (!isForCurrentUser(state, action)) return;
        state.status = "succeeded";
        state.items = action.payload.items;
        state.fromCache = action.payload.fromCache;
        state.error = null;
      })
      .addCase(fetchFavorites.rejected, (state, action) => {
        if (!isForCurrentUser(state, action)) return;
        state.status = "failed";
        state.error = action.payload;
      })

      .addCase(addFavorite.pending, (state, action) => {
        state.savingId = action.meta.arg.quest.id;
      })
      .addCase(addFavorite.fulfilled, (state, action) => {
        state.savingId = null;
        if (!isForCurrentUser(state, action)) return;
        state.items = [action.payload, ...state.items.filter((f) => f.questId !== action.payload.questId)];
      })

      .addCase(updateFavoriteNote.pending, (state, action) => {
        state.savingId = action.meta.arg.questId;
      })
      .addCase(updateFavoriteNote.fulfilled, (state, action) => {
        state.savingId = null;
        if (!isForCurrentUser(state, action)) return;
        const favorite = state.items.find((f) => f.questId === action.payload.questId);
        if (favorite) Object.assign(favorite, action.payload);
      })

      .addCase(removeFavorite.pending, (state, action) => {
        state.savingId = action.meta.arg.questId;
      })
      .addCase(removeFavorite.fulfilled, (state, action) => {
        state.savingId = null;
        if (isForCurrentUser(state, action)) state.items = state.items.filter((f) => f.questId !== action.payload);
      })

      // Any failed change: stop the spinner (the error message is shown by the hook)
      .addMatcher(isAnyOf(addFavorite.rejected, updateFavoriteNote.rejected, removeFavorite.rejected), (state) => {
        state.savingId = null;
      });
  },
});

export default favoritesSlice.reducer;

export const selectFavoritesState = (state) => state.favorites;
export const selectFavorite = (state, questId) =>
  state.favorites.items.find((f) => f.questId === questId) ?? null;
