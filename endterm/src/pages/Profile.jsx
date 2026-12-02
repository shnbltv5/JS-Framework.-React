import { useState } from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import { useAuth } from "../context/AuthContext.jsx";
import { getAuthErrorMessage } from "../services/authService.js";
import { useFavorites } from "../hooks/useFavorites.js";
import { useExpeditions } from "../hooks/useExpeditions.js";
import { useOnlineStatus } from "../hooks/useOnlineStatus.js";
import { selectGold } from "../features/profile/profileSlice.js";
import { selectHeroes } from "../features/heroes/heroesSelectors.js";
import { MISSION_STATUS_LABELS } from "../constants.js";
import NoteEditor from "../components/NoteEditor.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import CachedNotice from "../components/CachedNotice.jsx";

const PROVIDER_NAMES = {
  password: "Email and password",
  "google.com": "Google",
};

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : "—";
}

function FavoritesList() {
  const { favorites, status, error, fromCache, savingId, saveNote, remove, retry } = useFavorites();
  const isOnline = useOnlineStatus();

  if (status === "loading") return <StatusMessage variant="loading" title="Loading favorites..." />;
  if (status === "failed") {
    return <StatusMessage variant="error" title="Could not load favorites" text={error.message} actionLabel="Try again" onAction={retry} />;
  }
  if (favorites.length === 0) {
    return (
      <StatusMessage variant="empty" title="No favorite quests yet" text="Open any quest and press “Add to favorites”.">
        <Link to="/quests" className="btn">
          Browse quests
        </Link>
      </StatusMessage>
    );
  }

  return (
    <>
      {fromCache && <CachedNotice />}
      <ul className="favorite-list">
        {favorites.map((favorite) => (
          <li key={favorite.questId} className="card">
            <div className="panel-head">
              <h3>
                <Link to={`/quests/${favorite.questId}`}>{favorite.title}</Link>
              </h3>
              <button
                type="button"
                className="btn btn-ghost btn-ink"
                disabled={savingId === favorite.questId || !isOnline}
                onClick={() => remove(favorite.questId)}
              >
                Remove
              </button>
            </div>
            <p className="quest-meta">
              {favorite.region} · {favorite.reward}g · saved {new Date(favorite.addedAt).toLocaleDateString()}
            </p>
            <NoteEditor
              key={favorite.updatedAt}
              favorite={favorite}
              saving={savingId === favorite.questId}
              disabled={!isOnline}
              onSave={saveNote}
            />
          </li>
        ))}
      </ul>
    </>
  );
}

// Protected page: ProtectedRoute lets us in only when `user` exists.
export default function Profile() {
  const { user, logOut } = useAuth();
  const gold = useSelector(selectGold);
  const heroes = useSelector(selectHeroes);
  const { stats, finished } = useExpeditions();
  const { favorites } = useFavorites();
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    setError("");
    try {
      // After signOut, user becomes null and ProtectedRoute sends us to /login
      await logOut();
    } catch (err) {
      setError(getAuthErrorMessage(err));
      setLoggingOut(false);
    }
  }

  const providerId = user.providerData[0]?.providerId;

  return (
    <section className="profile-page">
      <div className="stats">
        <div className="stat">
          <span>Gold</span>
          <strong>{gold}g</strong>
        </div>
        <div className="stat">
          <span>Heroes</span>
          <strong>{heroes.length}</strong>
        </div>
        <div className="stat">
          <span>Expeditions won</span>
          <strong>
            {stats.won} / {stats.won + stats.lost}
          </strong>
        </div>
        <div className="stat">
          <span>Favorite quests</span>
          <strong>{favorites.length}</strong>
        </div>
      </div>

      <article className="panel detail profile-card">
        <div className="card-head">
          <span className="quest-avatar" aria-hidden="true">🧙</span>
          <h2>{user.displayName || "Adventurer profile"}</h2>
        </div>

        <dl className="facts">
          <div>
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </div>
          <div>
            <dt>UID</dt>
            <dd className="uid">{user.uid}</dd>
          </div>
          <div>
            <dt>Signed in with</dt>
            <dd>{PROVIDER_NAMES[providerId] ?? providerId ?? "—"}</dd>
          </div>
          <div>
            <dt>Email verified</dt>
            <dd>{user.emailVerified ? "Yes" : "No"}</dd>
          </div>
          <div>
            <dt>Account created</dt>
            <dd>{formatDate(user.metadata.creationTime)}</dd>
          </div>
          <div>
            <dt>Last sign-in</dt>
            <dd>{formatDate(user.metadata.lastSignInTime)}</dd>
          </div>
        </dl>

        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}

        <div className="form-actions">
          <button type="button" className="btn" onClick={handleLogout} disabled={loggingOut}>
            {loggingOut ? "Logging out..." : "Log out"}
          </button>
        </div>
      </article>

      <div className="profile-columns">
        <div>
          <h3 className="section-title">Favorite quests</h3>
          <FavoritesList />
        </div>

        <div>
          <h3 className="section-title">Recent expeditions</h3>
          {finished.length === 0 ? (
            <StatusMessage variant="empty" title="No finished expeditions" text="Send heroes on an open quest." />
          ) : (
            <ul className="log-list log-card">
              {finished.slice(0, 5).map((m) => (
                <li key={m.id}>
                  <Link to={`/quests/${m.questId}`}>{m.questTitle}</Link>
                  <span className={`badge mission-badge-${m.status}`}>{MISSION_STATUS_LABELS[m.status]}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="dash-more">
            <Link to="/expeditions">All expeditions →</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
