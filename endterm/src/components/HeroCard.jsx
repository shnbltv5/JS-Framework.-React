import { useState } from "react";
import { Link } from "react-router";
import { HERO_CLASSES, HERO_STATUS_LABELS } from "../constants.js";
import XpBar from "./XpBar.jsx";
import { heroState } from "../features/expeditions/expeditionRules.js";

// Delete needs a second click ("Yes, delete"), so a hero is never removed by accident
export default function HeroCard({ hero, now, deleting, disabled, onEdit, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const heroClass = HERO_CLASSES[hero.heroClass];
  const onMission = hero.status === "on-mission";
  const state = heroState(hero, now);
  const restLeft = Math.ceil((hero.restUntil - now) / 1000);

  return (
    <article className={`card hero-card class-${hero.heroClass}`}>
      <div className="card-head">
        <span className={`quest-avatar hero-avatar is-${state}`} aria-hidden="true">
          {heroClass.emoji}
          {state === "resting" && (
            <span className="zzz">
              z<span>z</span>
            </span>
          )}
        </span>
        <div>
          <h3>{hero.name}</h3>
          <p className="quest-meta">{heroClass.label}</p>
        </div>
      </div>

      <span className={`badge hero-badge-${state}`}>
        {HERO_STATUS_LABELS[state]}
        {state === "resting" && ` · ${restLeft}s`}
      </span>
      {hero.bio && <p className="hero-bio">{hero.bio}</p>}
      <XpBar hero={hero} />

      <div className="card-bottom form-actions">
        {confirming ? (
          <>
            <button type="button" className="btn btn-danger" disabled={deleting} onClick={() => onDelete(hero)}>
              {deleting ? "Deleting..." : "Yes, delete"}
            </button>
            <button type="button" className="btn btn-ghost btn-ink" disabled={deleting} onClick={() => setConfirming(false)}>
              Keep
            </button>
          </>
        ) : (
          <>
            <Link to={`/heroes/${hero.id}`} className="btn btn-small">
              Details
            </Link>
            <button type="button" className="btn btn-ghost btn-ink" disabled={disabled} onClick={() => onEdit(hero)}>
              Edit
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-ink"
              disabled={disabled || onMission}
              title={onMission ? "A hero on an expedition cannot leave the guild" : undefined}
              onClick={() => setConfirming(true)}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </article>
  );
}
