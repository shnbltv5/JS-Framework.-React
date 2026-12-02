// Favorites work for everybody: a guest saves them on this device,
// a logged-in user in Firestore. uid = null means a guest (see services/favoritesApi.js).
import { createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../../services/favoritesApi.js";
import { toErrorPayload } from "../shared.js";

/**
 * READ. After login the guest favorites are moved into the account first,
 * so nothing saved before login is lost.
 */
export const fetchFavorites = createAsyncThunk(
  "favorites/fetch",
  async ({ uid }, { rejectWithValue }) => {
    try {
      const { items, fromCache } = await api.getFavorites(uid);
      if (!uid) return { items, fromCache, moved: 0 };
      const moved = await api.mergeGuestFavorites(uid, items);
      return { items: [...moved, ...items], fromCache, moved: moved.length };
    } catch (error) {
      return rejectWithValue(toErrorPayload(error));
    }
  },
  {
    condition: ({ force }, { getState }) => {
      const { status } = getState().favorites;
      return force ? status !== "loading" : status === "idle";
    },
  },
);

export const addFavorite = createAsyncThunk("favorites/add", async ({ uid, quest }, { rejectWithValue }) => {
  try {
    return await api.addFavorite(uid, quest);
  } catch (error) {
    return rejectWithValue(toErrorPayload(error));
  }
});

export const updateFavoriteNote = createAsyncThunk(
  "favorites/updateNote",
  async ({ uid, questId, note }, { rejectWithValue }) => {
    try {
      return await api.updateNote(uid, questId, note);
    } catch (error) {
      return rejectWithValue(toErrorPayload(error));
    }
  },
);

export const removeFavorite = createAsyncThunk("favorites/remove", async ({ uid, questId }, { rejectWithValue }) => {
  try {
    return await api.removeFavorite(uid, questId);
  } catch (error) {
    return rejectWithValue(toErrorPayload(error));
  }
});
