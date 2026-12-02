import { Link } from "react-router";
import { MISSION_STATUS_LABELS } from "../constants.js";
import DifficultyStars from "./DifficultyStars.jsx";
import { HERO_CLASSES } from "../constants.js";

function formatLeft(ms) {
  const seconds = Math.ceil(ms / 1000);
  return seconds >= 60 ? `${Math.floor(seconds / 60)}m ${seconds % 60}s` : `${seconds}s`;
}

/** One expedition: on the road (timer + "Collect results") or finished (result). */
export default function MissionCard({ mission, heroes = [], now, finishing, disabled, onFinish }) {
  const inProgress = mission.status === "in-progress";
  const total = mission.endsAt - mission.startedAt;
  const left = Math.max(0, mission.endsAt - now);
  const progress = Math.min(100, ((total - left) / total) * 100);
  const back = inProgress && left === 0;

  return (
    <article className={`card mission-card mission-${mission.status}`}>
      {mission.status === "success" && <span className="mission-stamp" aria-hidden="true">🏆</span>}
      <div className="card-top">
        <span className={`badge mission-badge-${mission.status}`}>
          {back ? "Back at the guild" : MISSION_STATUS_LABELS[mission.status]}
        </span>
        <DifficultyStars level={mission.questDifficulty} />
      </div>
      <h3>
        <Link to={`/quests/${mission.questId}`}>{mission.questTitle}</Link>
      </h3>
      <p className="quest-meta">
        {mission.region} · team: {mission.heroNames.join(", ")}
      </p>
      <p className="quest-meta">
        Chance {Math.round(mission.chance * 100)}% · reward {mission.questReward}g
      </p>

      {inProgress && (
        <>
          <div className="road" role="progressbar" aria-label="Journey" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
            <div className="road-track">
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${progress}%` }} />
              </div>
              {/* the team walks along the road; when it is back it jumps with joy */}
              <span className={back ? "party is-back" : "party"} style={{ left: `${progress}%` }} aria-hidden="true">
                {mission.heroIds.map((id, i) => {
                  const hero = heroes.find((h) => h.id === id);
                  return (
                    <span key={id} style={{ animationDelay: `${i * 0.15}s` }}>
                      {hero ? HERO_CLASSES[hero.heroClass].emoji : "🛡️"}
                    </span>
                  );
                })}
              </span>
            </div>
            <span className="road-end" aria-hidden="true">🏰</span>
          </div>
          <div className="card-bottom">
            {back ? (
              <button type="button" className="btn" disabled={finishing || disabled} onClick={() => onFinish(mission)}>
                {finishing ? "Opening the report..." : "Collect results"}
              </button>
            ) : (
              <p className="quest-meta">Back in {formatLeft(left)}</p>
            )}
          </div>
        </>
      )}

      {!inProgress && (
        <p className="mission-result">
          {mission.status === "success" ? `+${mission.goldEarned}g · ` : ""}+{mission.xpEarned} XP for each hero ·{" "}
          {new Date(mission.resolvedAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
        </p>
      )}
    </article>
  );
}
