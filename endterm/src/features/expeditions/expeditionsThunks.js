// The business operation of the app: an expedition connects a quest (quest API)
// and heroes (Firestore). These thunks change both entities.
import { createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../../services/missionsApi.js";
import { updateQuestStatus } from "../quests/questsThunks.js";
import { NotFoundError } from "../../services/errors.js";
import { toErrorPayload } from "../shared.js";
import { successChance } from "./expeditionRules.js";

export const fetchExpeditions = createAsyncThunk(
  "expeditions/fetch",
  async ({ uid }, { rejectWithValue }) => {
    try {
      return await api.getMissions(uid);
    } catch (error) {
      return rejectWithValue(toErrorPayload(error));
    }
  },
  {
    condition: ({ force }, { getState }) => {
      const { status } = getState().expeditions;
      return force ? status !== "loading" : status === "idle";
    },
  },
);

/**
 * START: heroes -> "on-mission", new mission in Firestore, quest -> "active".
 * The chance is calculated again here from the heroes in the store: the UI only shows it.
 */
export const startExpedition = createAsyncThunk(
  "expeditions/start",
  async ({ uid, quest, heroIds }, { getState, dispatch, rejectWithValue }) => {
    try {
      const heroes = getState().heroes.items.filter((hero) => heroIds.includes(hero.id));
      const chance = successChance(heroes, quest);
      const result = await api.startMission(uid, { quest, heroIds, chance });
      // The quest API changes the quest; the quest list and the dashboard update by themselves
      await dispatch(updateQuestStatus({ id: quest.id, status: "active" }));
      return result;
    } catch (error) {
      return rejectWithValue(toErrorPayload(error));
    }
  },
  // Protection from a double click: only one expedition is started at a time
  { condition: (arg, { getState }) => !getState().expeditions.starting },
);

/**
 * FINISH: the dice are rolled here, not in the reducer (a reducer must be pure:
 * the same action always gives the same state). Then:
 * victory -> quest "completed", gold + XP; defeat -> quest "open" again, a little XP.
 */
export const finishExpedition = createAsyncThunk(
  "expeditions/finish",
  async ({ uid, missionId }, { getState, dispatch, rejectWithValue }) => {
    try {
      const mission = getState().expeditions.items.find((m) => m.id === missionId);
      if (!mission) throw new NotFoundError("This expedition was not found.");
      const outcome = Math.random() < mission.chance ? "success" : "failed";
      const result = await api.finishMission(uid, mission, outcome);
      await dispatch(
        updateQuestStatus({ id: mission.questId, status: outcome === "success" ? "completed" : "open" }),
      );
      return result;
    } catch (error) {
      return rejectWithValue(toErrorPayload(error));
    }
  },
  { condition: ({ missionId }, { getState }) => getState().expeditions.finishingId !== missionId },
);
