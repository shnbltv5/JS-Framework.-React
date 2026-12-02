// Heroes of the logged-in user. Changed by CRUD and by expeditions (status, XP, level).
import { createSlice } from "@reduxjs/toolkit";
import { createHero, deleteHero, fetchHeroes, trainHero, updateHero } from "./heroesThunks.js";
import { finishExpedition, startExpedition } from "../expeditions/expeditionsThunks.js";
import { isForCurrentUser, sessionChanged } from "../session.js";

const initialState = {
  uid: null,
  items: [],
  status: "idle", // loading of the list
  error: null,
  fromCache: false, // the list came from the offline copy
  saving: false, // create or update is running
  deletingId: null,
  trainingId: null,
};

// Puts new versions of heroes into the list (after an update or an expedition)
function replaceHeroes(state, heroes) {
  for (const hero of heroes) {
    const index = state.items.findIndex((h) => h.id === hero.id);
    if (index !== -1) state.items[index] = hero;
  }
}

const heroesSlice = createSlice({
  name: "heroes",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(sessionChanged, (state, action) => {
        if (state.uid === action.payload) return state;
        return { ...initialState, uid: action.payload };
      })

      .addCase(fetchHeroes.pending, (state, action) => {
        if (isForCurrentUser(state, action)) state.status = "loading";
      })
      .addCase(fetchHeroes.fulfilled, (state, action) => {
        if (!isForCurrentUser(state, action)) return;
        state.status = "succeeded";
        state.items = action.payload.items;
        state.fromCache = action.payload.fromCache;
        state.error = null;
      })
      .addCase(fetchHeroes.rejected, (state, action) => {
        if (!isForCurrentUser(state, action)) return;
        state.status = "failed";
        state.error = action.payload;
      })

      .addCase(createHero.pending, (state) => {
        state.saving = true;
      })
      .addCase(createHero.fulfilled, (state, action) => {
        state.saving = false;
        if (isForCurrentUser(state, action)) state.items.push(action.payload);
      })
      .addCase(createHero.rejected, (state) => {
        state.saving = false;
      })

      .addCase(updateHero.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateHero.fulfilled, (state, action) => {
        state.saving = false;
        if (isForCurrentUser(state, action)) replaceHeroes(state, [action.payload]);
      })
      .addCase(updateHero.rejected, (state) => {
        state.saving = false;
      })

      .addCase(deleteHero.pending, (state, action) => {
        state.deletingId = action.meta.arg.id;
      })
      .addCase(deleteHero.fulfilled, (state, action) => {
        state.deletingId = null;
        if (isForCurrentUser(state, action)) state.items = state.items.filter((h) => h.id !== action.payload);
      })
      .addCase(deleteHero.rejected, (state) => {
        state.deletingId = null;
      })

      .addCase(trainHero.pending, (state, action) => {
        state.trainingId = action.meta.arg.id;
      })
      .addCase(trainHero.fulfilled, (state, action) => {
        state.trainingId = null;
        if (isForCurrentUser(state, action)) replaceHeroes(state, [action.payload.hero]);
      })
      .addCase(trainHero.rejected, (state) => {
        state.trainingId = null;
      })

      // Business operation: heroes leave on an expedition and come back with XP
      .addCase(startExpedition.fulfilled, (state, action) => {
        if (isForCurrentUser(state, action)) replaceHeroes(state, action.payload.heroes);
      })
      .addCase(finishExpedition.fulfilled, (state, action) => {
        if (isForCurrentUser(state, action)) replaceHeroes(state, action.payload.heroes);
      });
  },
});

export default heroesSlice.reducer;
