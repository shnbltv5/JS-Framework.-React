import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../context/AuthContext.jsx";
import { createHero, deleteHero, fetchHeroes, trainHero, updateHero } from "../features/heroes/heroesThunks.js";
import { selectHeroesState } from "../features/heroes/heroesSelectors.js";
import { showToast } from "../features/toasts/toastsSlice.js";
import { uiStatus } from "../features/shared.js";

/**
 * Heroes of the logged-in user + CRUD actions.
 * Every action returns true or false, and shows a message: "Hero created" / the error.
 */
export function useHeroes() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const uid = user.uid;
  const { items, status, error, fromCache, saving, deletingId, trainingId } = useSelector(selectHeroesState);

  // unwrap() turns the result of a thunk into a normal Promise: fulfilled -> value, rejected -> throw
  async function run(thunk, successText) {
    try {
      const result = await dispatch(thunk).unwrap();
      dispatch(showToast(successText(result)));
      return true;
    } catch (err) {
      dispatch(showToast(err.message, "error"));
      return false;
    }
  }

  return {
    heroes: items,
    status: uiStatus(status),
    error,
    fromCache,
    saving,
    deletingId,
    trainingId,
    retry: () => dispatch(fetchHeroes({ uid, force: true })),
    create: (data) => run(createHero({ uid, data }), (hero) => `${hero.name} joined the guild!`),
    update: (id, data) => run(updateHero({ uid, id, data }), (hero) => `${hero.name} was updated.`),
    remove: (hero) => run(deleteHero({ uid, id: hero.id }), () => `${hero.name} left the guild.`),
    train: (hero) =>
      run(trainHero({ uid, id: hero.id }), ({ hero: trained, cost }) =>
        trained.level > hero.level
          ? `${trained.name} reached level ${trained.level}! (−${cost}g)`
          : `${trained.name} trained: +50 XP (−${cost}g).`,
      ),
  };
}
