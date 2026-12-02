import { useState } from "react";
import { NOTE_MAX } from "../services/favoritesApi.js";

/** A personal note for a favorite quest. Save appears only when the text was changed. */
export default function NoteEditor({ favorite, saving, disabled, onSave }) {
  const [draft, setDraft] = useState(favorite.note);
  const changed = draft.trim() !== favorite.note;
  const tooLong = draft.trim().length > NOTE_MAX;

  function handleSubmit(e) {
    e.preventDefault();
    if (changed && !tooLong) onSave(favorite.questId, draft);
  }

  return (
    <form className="note-editor" onSubmit={handleSubmit}>
      <label className="field">
        <span className="field-head">
          Your note
          <span className={tooLong ? "counter is-over" : "counter"}>
            {draft.trim().length}/{NOTE_MAX}
          </span>
        </span>
        <textarea
          rows={2}
          value={draft}
          placeholder="Why this quest? Who to take?"
          onChange={(e) => setDraft(e.target.value)}
        />
      </label>
      {tooLong && <span className="field-error">A note can have at most {NOTE_MAX} characters.</span>}
      {changed && (
        <div className="form-actions">
          <button type="submit" className="btn btn-small" disabled={saving || disabled || tooLong}>
            {saving ? "Saving..." : "Save note"}
          </button>
          <button type="button" className="btn btn-ghost btn-ink" onClick={() => setDraft(favorite.note)}>
            Undo
          </button>
        </div>
      )}
    </form>
  );
}
