import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useAuth } from "../context/AuthContext.jsx";
import { sessionChanged } from "../features/session.js";
import { fetchProfile } from "../features/profile/profileSlice.js";
import { fetchHeroes } from "../features/heroes/heroesThunks.js";
import { fetchExpeditions } from "../features/expeditions/expeditionsThunks.js";
import { fetchFavorites } from "../features/favorites/favoritesThunks.js";

/**
 * Connects AuthContext (who is logged in) with Redux (the personal data).
 * Login -> the data of this user is loaded. Logout -> it is removed from the store.
 * Back online -> it is loaded again, because offline we could only show the saved copy.
 */
export function useSessionSync() {
  const dispatch = useDispatch();
  const { user, loading } = useAuth();
  const uid = user?.uid ?? null;

  useEffect(() => {
    if (loading) return; // Firebase has not restored the session yet

    function loadAll(force = false) {
      dispatch(fetchFavorites({ uid, force }));
      if (!uid) return; // a guest has only favorites
      dispatch(fetchProfile({ uid, force }));
      dispatch(fetchHeroes({ uid, force }));
      dispatch(fetchExpeditions({ uid, force }));
    }

    dispatch(sessionChanged(uid));
    loadAll();

    const reload = () => loadAll(true);
    window.addEventListener("online", reload);
    return () => window.removeEventListener("online", reload);
  }, [dispatch, loading, uid]);
}
