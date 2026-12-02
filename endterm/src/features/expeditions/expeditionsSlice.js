// Expeditions (missions) of the logged-in user: the ones on the road and the history.
import { createSlice } from "@reduxjs/toolkit";
import { fetchExpeditions, finishExpedition, startExpedition } from "./expeditionsThunks.js";
import { isForCurrentUser, sessionChanged } from "../session.js";

const initialState = {
  uid: null,
  items: [], // newest first
  status: "idle",
  error: null,
  fromCache: false,
  starting: false,
  finishingId: null,
};

const expeditionsSlice = createSlice({
  name: "expeditions",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(sessionChanged, (state, action) => {
        if (state.uid === action.payload) return state;
        return { ...initialState, uid: action.payload };
      })

      .addCase(fetchExpeditions.pending, (state, action) => {
        if (isForCurrentUser(state, action)) state.status = "loading";
      })
      .addCase(fetchExpeditions.fulfilled, (state, action) => {
        if (!isForCurrentUser(state, action)) return;
        state.status = "succeeded";
        state.items = action.payload.items;
        state.fromCache = action.payload.fromCache;
        state.error = null;
      })
      .addCase(fetchExpeditions.rejected, (state, action) => {
        if (!isForCurrentUser(state, action)) return;
        state.status = "failed";
        state.error = action.payload;
      })

      .addCase(startExpedition.pending, (state) => {
        state.starting = true;
      })
      .addCase(startExpedition.fulfilled, (state, action) => {
        state.starting = false;
        if (isForCurrentUser(state, action)) state.items.unshift(action.payload.mission);
      })
      .addCase(startExpedition.rejected, (state) => {
        state.starting = false;
      })

      .addCase(finishExpedition.pending, (state, action) => {
        state.finishingId = action.meta.arg.missionId;
      })
      .addCase(finishExpedition.fulfilled, (state, action) => {
        state.finishingId = null;
        if (!isForCurrentUser(state, action)) return;
        const index = state.items.findIndex((m) => m.id === action.payload.mission.id);
        if (index !== -1) state.items[index] = action.payload.mission;
      })
      .addCase(finishExpedition.rejected, (state) => {
        state.finishingId = null;
      });
  },
});

export default expeditionsSlice.reducer;
