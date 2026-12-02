// The Redux store: one object with the state of the whole app, split into feature slices.
import { configureStore } from "@reduxjs/toolkit";
import questsReducer from "../features/quests/questsSlice.js";
import dashboardReducer from "../features/dashboard/dashboardSlice.js";
import bestiaryReducer from "../features/bestiary/bestiarySlice.js";
import profileReducer from "../features/profile/profileSlice.js";
import heroesReducer from "../features/heroes/heroesSlice.js";
import expeditionsReducer from "../features/expeditions/expeditionsSlice.js";
import favoritesReducer from "../features/favorites/favoritesSlice.js";
import toastsReducer from "../features/toasts/toastsSlice.js";

// configureStore adds redux-thunk (for createAsyncThunk), Redux DevTools
// and checks for mutations / non-serializable values in development.
export const store = configureStore({
  reducer: {
    // shared data (quest API + public API)
    quests: questsReducer,
    dashboard: dashboardReducer,
    bestiary: bestiaryReducer,
    // personal data of the logged-in user (Firestore), cleared on logout
    profile: profileReducer,
    heroes: heroesReducer,
    expeditions: expeditionsReducer,
    favorites: favoritesReducer, // a guest's favorites come from localStorage
    // UI messages
    toasts: toastsReducer,
  },
});
