import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../context/AuthContext.jsx";
import {
  fetchExpeditions,
  finishExpedition,
  startExpedition,
} from "../features/expeditions/expeditionsThunks.js";
import {
  selectActiveExpeditions,
  selectExpeditionsState,
  selectExpeditionStats,
  selectFinishedExpeditions,
} from "../features/expeditions/expeditionsSelectors.js";
import { showToast } from "../features/toasts/toastsSlice.js";
import { uiStatus } from "../features/shared.js";

/**
 * Business logic hook: send heroes on a quest and collect the result.
 * The page only calls start(quest, heroIds) and finish(mission).
 */
export function useExpeditions() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const uid = user?.uid ?? null;

  const { status, error, fromCache, starting, finishingId } = useSelector(selectExpeditionsState);
  const active = useSelector(selectActiveExpeditions);
  const finished = useSelector(selectFinishedExpeditions);
  const stats = useSelector(selectExpeditionStats);

  async function start(quest, heroIds) {
    try {
      const { mission } = await dispatch(startExpedition({ uid, quest, heroIds })).unwrap();
      dispatch(showToast(`${mission.heroNames.join(", ")} set off to “${mission.questTitle}”.`));
      return true;
    } catch (err) {
      // condition returned false (a double click): unwrap throws { name: "ConditionError" }
      if (err.name !== "ConditionError") dispatch(showToast(err.message, "error"));
      return false;
    }
  }

  async function finish(mission) {
    try {
      const result = await dispatch(finishExpedition({ uid, missionId: mission.id })).unwrap();
      const text =
        result.mission.status === "success"
          ? `Victory! +${result.goldEarned}g and +${result.mission.xpEarned} XP for the team.`
          : `The team failed “${mission.questTitle}” and came back with +${result.mission.xpEarned} XP.`;
      dispatch(showToast(text, result.mission.status === "success" ? "success" : "info"));
      return true;
    } catch (err) {
      if (err.name !== "ConditionError") dispatch(showToast(err.message, "error"));
      return false;
    }
  }

  return {
    status: uiStatus(status),
    error,
    fromCache,
    active,
    finished,
    stats,
    starting,
    finishingId,
    start,
    finish,
    retry: () => dispatch(fetchExpeditions({ uid, force: true })),
  };
}
