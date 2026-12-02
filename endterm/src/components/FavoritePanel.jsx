import { useFavorites } from "../hooks/useFavorites.js";
import { useOnlineStatus } from "../hooks/useOnlineStatus.js";
import NoteEditor from "./NoteEditor.jsx";

// "Add to favorites" + a note, on the quest details page
export default function FavoritePanel({ quest }) {
  const { find, add, remove, saveNote, savingId, isGuest, status } = useFavorites();
  const isOnline = useOnlineStatus();
  const favorite = find(quest.id);
  const saving = savingId === quest.id;
  // A guest saves on this device, so it works offline too
  const blocked = !isGuest && !isOnline;

  if (status === "loading") return null;

  return (
    <div className="side-panel">
      <div className="panel-head">
        <h3>{favorite ? "★ In your favorites" : "Favorites"}</h3>
        {favorite ? (
          <button type="button" className="btn btn-ghost btn-ink" disabled={saving || blocked} onClick={() => remove(quest.id)}>
            Remove
          </button>
        ) : (
          <button type="button" className="btn btn-small" disabled={saving || blocked} onClick={() => add(quest)}>
            {saving ? "Saving..." : "☆ Add to favorites"}
          </button>
        )}
      </div>
      {favorite && <NoteEditor key={favorite.updatedAt} favorite={favorite} saving={saving} disabled={blocked} onSave={saveNote} />}
      {isGuest && <p className="quest-meta">Saved on this device. Log in and they move to your account.</p>}
      {blocked && <p className="quest-meta">Offline: favorites can be changed when the connection is back.</p>}
    </div>
  );
}
