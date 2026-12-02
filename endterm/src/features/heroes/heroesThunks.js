// CRUD for heroes. Every thunk gets the uid, so the slice can ignore answers for an old user.
import { createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../../services/heroesApi.js";
import { toErrorPayload } from "../shared.js";

// READ: all heroes of the user
export const fetchHeroes = createAsyncThunk(
  "heroes/fetch",
  async ({ uid }, { rejectWithValue }) => {
    try {
      return await api.getHeroes(uid);
    } catch (error) {
      return rejectWithValue(toErrorPayload(error));
    }
  },
  {
    // Loaded once per login; the list then changes through create/update/delete.
    // force: the "Try again" button and coming back online.
    condition: ({ force }, { getState }) => {
      const { status } = getState().heroes;
      return force ? status !== "loading" : status === "idle";
    },
  },
);

// CREATE
export const createHero = createAsyncThunk("heroes/create", async ({ uid, data }, { rejectWithValue }) => {
  try {
    return await api.createHero(uid, data);
  } catch (error) {
    return rejectWithValue(toErrorPayload(error));
  }
});

// UPDATE
export const updateHero = createAsyncThunk("heroes/update", async ({ uid, id, data }, { rejectWithValue }) => {
  try {
    return await api.updateHero(uid, id, data);
  } catch (error) {
    return rejectWithValue(toErrorPayload(error));
  }
});

// DELETE
export const deleteHero = createAsyncThunk("heroes/delete", async ({ uid, id }, { rejectWithValue }) => {
  try {
    return await api.deleteHero(uid, id);
  } catch (error) {
    return rejectWithValue(toErrorPayload(error));
  }
});

// TRAIN: gold -> experience (changes the hero and the profile)
export const trainHero = createAsyncThunk("heroes/train", async ({ uid, id }, { rejectWithValue }) => {
  try {
    return await api.trainHero(uid, id);
  } catch (error) {
    return rejectWithValue(toErrorPayload(error));
  }
});
