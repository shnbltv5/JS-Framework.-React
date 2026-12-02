// One action for "another user logged in / logged out".
// Every slice with personal data (profile, heroes, expeditions, favorites) listens to it
// and forgets the data of the previous user, so one user never sees another user's data.
import { createAction } from "@reduxjs/toolkit";

/** payload: the new uid, or null for a guest */
export const sessionChanged = createAction("session/changed");

/** Personal data that arrives for an old user (after logout or another login) is ignored. */
export function isForCurrentUser(state, action) {
  return action.meta.arg.uid === state.uid;
}
