import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router";
import { useSelector } from "react-redux";
import { useAuth } from "../context/AuthContext.jsx";
import { useExpeditions } from "../hooks/useExpeditions.js";
import { useOnlineStatus } from "../hooks/useOnlineStatus.js";
import { selectHeroesState, selectReadyHeroes } from "../features/heroes/heroesSelectors.js";
import { selectActiveExpeditionForQuest } from "../features/expeditions/expeditionsSelectors.js";
import { heroPower, heroState, successChance, missionDuration } from "../features/expeditions/expeditionRules.js";
import { useNow } from "../hooks/useNow.js";
import { HERO_CLASSES, MAX_TEAM } from "../constants.js";

// Choose up to 3 ready heroes and send them on this quest
function TeamPicker({ quest }) {
  const inGuild = useSelector(selectReadyHeroes);
  const resting = inGuild.filter((h) => (h.restUntil ?? 0) > Date.now());
  const now = useNow(resting.length > 0); // a resting hero appears in the list when the rest is over
  const heroes = useMemo(() => inGuild.filter((h) => heroState(h, now) === "ready"), [inGuild, now]);
  const { status } = useSelector(selectHeroesState);
  const { start, starting } = useExpeditions();
  const isOnline = useOnlineStatus();
  const [selectedIds, setSelectedIds] = useState([]);

  // Recalculated only when the team or the quest changes
  const chance = useMemo(() => {
    const team = heroes.filter((h) => selectedIds.includes(h.id));
    return successChance(team, quest);
  }, [heroes, selectedIds, quest]);

  function toggle(id) {
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }

  if (status !== "succeeded") return <p className="quest-meta">Calling your heroes...</p>;
  if (heroes.length === 0) {
    return (
      <p className="quest-meta">
        No hero is free right now. <Link to="/heroes">Recruit a hero</Link> or wait until a team comes back
        {resting.length > 0 && " and rests"}.
      </p>
    );
  }

  const full = selectedIds.length >= MAX_TEAM;
  const days = quest.durationDays;

  return (
    <>
      <p className="quest-meta">Choose up to {MAX_TEAM} heroes. Heroes strong in {quest.region} get +2 power.</p>
      {resting.length > 0 && (
        <p className="quest-meta">
          Resting: {resting.map((h) => `${h.name} (${Math.max(0, Math.ceil((h.restUntil - now) / 1000))}s)`).join(", ")}
        </p>
      )}
      <ul className="team-list">
        {heroes.map((hero) => {
          const checked = selectedIds.includes(hero.id);
          const strong = HERO_CLASSES[hero.heroClass].strongIn.includes(quest.region);
          return (
            <li key={hero.id}>
              <label className={checked ? "team-option is-checked" : "team-option"}>
                <input type="checkbox" checked={checked} disabled={!checked && full} onChange={() => toggle(hero.id)} />
                <span aria-hidden="true">{HERO_CLASSES[hero.heroClass].emoji}</span>
                <span className="team-name">{hero.name}</span>
                <span className="quest-meta">
                  Lv {hero.level} · power {heroPower(hero, quest.region)}
                  {strong && " ★"}
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      <div className="chance">
        <div className="xp-label">
          <span>Chance of success</span>
          <strong>{Math.round(chance * 100)}%</strong>
        </div>
        <div className="bar-track">
          <div className="bar-fill" style={{ width: `${chance * 100}%` }} />
        </div>
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="btn"
          disabled={selectedIds.length === 0 || starting || !isOnline}
          onClick={async () => {
            if (await start(quest, selectedIds)) setSelectedIds([]);
          }}
        >
          {starting ? "Sending..." : `Send the team (${days} ${days === 1 ? "day" : "days"} = ${missionDuration(quest) / 1000}s)`}
        </button>
      </div>
      {!isOnline && <p className="quest-meta">Offline: a team can be sent when the connection is back.</p>}
    </>
  );
}

export default function ExpeditionPanel({ quest }) {
  const { user } = useAuth();
  const location = useLocation();
  const myMission = useSelector((state) => selectActiveExpeditionForQuest(state, quest.id));

  let content;
  if (!user) {
    content = (
      <p className="quest-meta">
        <Link to="/login" state={{ from: location.pathname }}>
          Log in
        </Link>{" "}
        to send your heroes on this quest.
      </p>
    );
  } else if (myMission) {
    content = (
      <p className="quest-meta">
        Your team ({myMission.heroNames.join(", ")}) is on this quest. <Link to="/expeditions">Open expeditions</Link>
      </p>
    );
  } else if (quest.status === "active") {
    content = <p className="quest-meta">Another party has taken this quest.</p>;
  } else if (quest.status === "completed") {
    content = <p className="quest-meta">This quest is done. Reopen it to send a new team.</p>;
  } else {
    content = <TeamPicker quest={quest} />;
  }

  return (
    <div className="side-panel">
      <div className="panel-head">
        <h3>Expedition</h3>
      </div>
      {content}
    </div>
  );
}
