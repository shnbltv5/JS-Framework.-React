// Gold of the logged-in user (Firestore users/{uid}).
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as api from "../../services/profileApi.js";
import { toErrorPayload } from "../shared.js";
import { isForCurrentUser, sessionChanged } from "../session.js";
import { finishExpedition } from "../expeditions/expeditionsThunks.js";
import { trainHero } from "../heroes/heroesThunks.js";

export const fetchProfile = createAsyncThunk(
  "profile/fetch",
  async ({ uid }, { rejectWithValue }) => {
    try {
      return await api.getProfile(uid);
    } catch (error) {
      return rejectWithValue(toErrorPayload(error));
    }
  },
  { condition: ({ force }, { getState }) => force || getState().profile.status === "idle" },
);

const initialState = { uid: null, gold: 0, status: "idle", error: null };

const profileSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(sessionChanged, (state, action) => {
        if (state.uid === action.payload) return state;
        return { ...initialState, uid: action.payload };
      })
      .addCase(fetchProfile.pending, (state, action) => {
        if (isForCurrentUser(state, action)) state.status = "loading";
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        if (!isForCurrentUser(state, action)) return;
        state.status = "succeeded";
        state.gold = action.payload.gold;
        state.error = null;
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        if (!isForCurrentUser(state, action)) return;
        state.status = "failed";
        state.error = action.payload;
      })
      // A victory brings gold: the same number was added in Firestore with increment()
      .addCase(finishExpedition.fulfilled, (state, action) => {
        if (isForCurrentUser(state, action)) state.gold += action.payload.goldEarned;
      })
      // Training costs gold (in Firestore: increment(-cost))
      .addCase(trainHero.fulfilled, (state, action) => {
        if (isForCurrentUser(state, action)) state.gold -= action.payload.cost;
      });
  },
});

export default profileSlice.reducer;

export const selectGold = (state) => state.profile.gold;
