// Short messages in the corner: "Hero created", "Could not save"...
// Global UI state: any page or hook can show a message with dispatch(showToast(...)).
import { createSlice, nanoid } from "@reduxjs/toolkit";

const toastsSlice = createSlice({
  name: "toasts",
  initialState: [],
  reducers: {
    showToast: {
      reducer(state, action) {
        state.push(action.payload);
        if (state.length > 4) state.shift(); // not more than 4 at a time
      },
      // prepare makes the id here: a reducer must not create random values
      prepare(text, kind = "success") {
        return { payload: { id: nanoid(), text, kind } };
      },
    },
    hideToast(state, action) {
      return state.filter((toast) => toast.id !== action.payload);
    },
  },
});

export const { showToast, hideToast } = toastsSlice.actions;
export default toastsSlice.reducer;
