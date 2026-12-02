import { useMemo, useState } from "react";
import { useHeroes } from "../hooks/useHeroes.js";
import { useOnlineStatus } from "../hooks/useOnlineStatus.js";
import { useNow } from "../hooks/useNow.js";
import { HERO_CLASSES, MAX_HEROES } from "../constants.js";
import HeroForm from "../components/HeroForm.jsx";
import HeroCard from "../components/HeroCard.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import CachedNotice from "../components/CachedNotice.jsx";

// Protected page: CRUD for the second entity — heroes (saved in Firestore)
export default function Heroes() {
  const { heroes, status, error, fromCache, saving, deletingId, retry, create, update, remove } = useHeroes();
  const isOnline = useOnlineStatus();
  // The clock ticks only while somebody is resting (for the "Resting · 12s" badge)
  const anyResting = heroes.some((h) => h.status === "ready" && (h.restUntil ?? 0) > Date.now());
  const now = useNow(anyResting);

  // Local UI state: only this page needs it
  const [editing, setEditing] = useState(null);
  const [classFilter, setClassFilter] = useState("all");

  const visible = useMemo(
    () => (classFilter === "all" ? heroes : heroes.filter((h) => h.heroClass === classFilter)),
    [heroes, classFilter],
  );
  const full = heroes.length >= MAX_HEROES;

  async function handleSubmit(data) {
    if (!editing) return create(data);
    const saved = await update(editing.id, data);
    if (saved) setEditing(null);
    return saved;
  }

  function handleEdit(hero) {
    setEditing(hero);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <section>
      <div className="toolbar">
        <h2>Your guild</h2>
        {status === "succeeded" && (
          <span className="muted">
            {heroes.length} / {MAX_HEROES} heroes
          </span>
        )}
      </div>

      {!isOnline && <p className="cached-notice">You are offline: heroes can be changed again when the connection is back.</p>}

      {status === "succeeded" && full && !editing && (
        <p className="cached-notice">The guild hall is full. Delete a hero to recruit a new one.</p>
      )}

      {status === "succeeded" && (!full || editing) && (
        // key: a new form with new start values for every hero we edit
        <HeroForm
          key={editing?.id ?? "new"}
          initial={editing}
          saving={saving}
          disabled={!isOnline}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(null)}
        />
      )}

      {status === "loading" && <StatusMessage variant="loading" title="Calling your heroes..." />}

      {status === "failed" && (
        <StatusMessage variant="error" title="Could not load your heroes" text={error.message} actionLabel="Try again" onAction={retry} />
      )}

      {status === "succeeded" && (
        <>
          {fromCache && <CachedNotice />}

          {heroes.length === 0 ? (
            <StatusMessage
              variant="empty"
              title="The guild hall is empty"
              text="Recruit your first hero with the form above. Heroes go on expeditions and grow in level."
            />
          ) : (
            <>
              <div className="chips" role="group" aria-label="Filter by class">
                {["all", ...Object.keys(HERO_CLASSES)].map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={classFilter === value ? "chip is-active" : "chip"}
                    aria-pressed={classFilter === value}
                    onClick={() => setClassFilter(value)}
                  >
                    {value === "all" ? "All" : `${HERO_CLASSES[value].emoji} ${HERO_CLASSES[value].label}`}
                  </button>
                ))}
              </div>

              {visible.length === 0 ? (
                <StatusMessage variant="empty" title="No heroes of this class" text="Choose another class above." />
              ) : (
                <div className="grid">
                  {visible.map((hero) => (
                    <HeroCard
                      key={hero.id}
                      hero={hero}
                      now={now}
                      deleting={deletingId === hero.id}
                      disabled={!isOnline || saving}
                      onEdit={handleEdit}
                      onDelete={remove}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
