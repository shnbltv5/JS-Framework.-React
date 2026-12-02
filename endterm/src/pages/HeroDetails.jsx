import { Link, useParams } from "react-router";
import { useSelector } from "react-redux";
import { selectHeroById, selectHeroesState } from "../features/heroes/heroesSelectors.js";
import { selectExpeditionsOfHero } from "../features/expeditions/expeditionsSelectors.js";
import { selectGold } from "../features/profile/profileSlice.js";
import { heroState, trainCost } from "../features/expeditions/expeditionRules.js";
import { useHeroes } from "../hooks/useHeroes.js";
import { useOnlineStatus } from "../hooks/useOnlineStatus.js";
import { useNow } from "../hooks/useNow.js";
import { HERO_CLASSES, HERO_STATUS_LABELS, MAX_LEVEL, MISSION_STATUS_LABELS, TRAIN_XP } from "../constants.js";
import { uiStatus } from "../features/shared.js";
import XpBar from "../components/XpBar.jsx";
import StatusMessage from "../components/StatusMessage.jsx";

const formatDate = (time) => new Date(time).toLocaleDateString([], { dateStyle: "medium" });

// Guild hall training: spend gold, get experience
function TrainingPanel({ hero }) {
  const gold = useSelector(selectGold);
  const { train, trainingId } = useHeroes();
  const isOnline = useOnlineStatus();
  const cost = trainCost(hero);

  let reason = null;
  if (hero.level >= MAX_LEVEL) reason = "Maximum level reached.";
  else if (hero.status === "on-mission") reason = "The hero is on an expedition.";
  else if (gold < cost) reason = `Not enough gold: the guild has ${gold}g. Win expeditions to earn more.`;
  else if (!isOnline) reason = "Offline: training is available when the connection is back.";

  return (
    <div className="side-panel">
      <div className="panel-head">
        <h3>Training hall</h3>
        <button type="button" className="btn btn-small" disabled={Boolean(reason) || trainingId === hero.id} onClick={() => train(hero)}>
          {trainingId === hero.id ? "Training..." : `Train: ${cost}g → +${TRAIN_XP} XP`}
        </button>
      </div>
      <p className="quest-meta">{reason ?? `The price grows with the level. Your guild has ${gold}g.`}</p>
    </div>
  );
}

// Protected page with a dynamic route: /heroes/:id
export default function HeroDetails() {
  const { id } = useParams();
  const { status, error } = useSelector(selectHeroesState);
  const hero = useSelector((state) => selectHeroById(state, id));
  const missions = useSelector((state) => selectExpeditionsOfHero(state, id));
  const resting = hero ? (hero.restUntil ?? 0) > Date.now() && hero.status === "ready" : false;
  const now = useNow(resting);

  const back = (
    <div className="form-actions">
      <Link to="/heroes" className="btn btn-ghost">
        ← All heroes
      </Link>
    </div>
  );

  if (uiStatus(status) === "loading") return <StatusMessage variant="loading" title="Looking for the hero..." />;
  if (status === "failed") return <StatusMessage variant="error" title="Could not load heroes" text={error.message} />;
  if (!hero) {
    return (
      <section>
        {back}
        <StatusMessage variant="error" title="Hero not found" text="There is no hero with this id in your guild." />
      </section>
    );
  }

  const heroClass = HERO_CLASSES[hero.heroClass];
  const finished = missions.filter((m) => m.status !== "in-progress");
  const won = finished.filter((m) => m.status === "success").length;

  return (
    <section>
      {back}
      <article className="panel detail">
        <div className="card-head">
          <span className="quest-avatar" aria-hidden="true">
            {heroClass.emoji}
          </span>
          <h2>{hero.name}</h2>
        </div>
        {hero.bio && <p>{hero.bio}</p>}
        <XpBar hero={hero} />

        <dl className="facts">
          <div>
            <dt>Class</dt>
            <dd>{heroClass.label}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              {HERO_STATUS_LABELS[heroState(hero, now)]}
              {heroState(hero, now) === "resting" && ` (${Math.ceil((hero.restUntil - now) / 1000)}s left)`}
            </dd>
          </div>
          <div>
            <dt>Level</dt>
            <dd>{hero.level}</dd>
          </div>
          <div>
            <dt>Experience</dt>
            <dd>{hero.xp} XP</dd>
          </div>
          <div>
            <dt>Strong in</dt>
            <dd>{heroClass.strongIn.length ? heroClass.strongIn.join(", ") : "Any region (+10% heal)"}</dd>
          </div>
          <div>
            <dt>Expeditions</dt>
            <dd>
              {won} won of {finished.length}
            </dd>
          </div>
          <div>
            <dt>Joined</dt>
            <dd>{formatDate(hero.createdAt)}</dd>
          </div>
          <div>
            <dt>Last change</dt>
            <dd>{formatDate(hero.updatedAt)}</dd>
          </div>
        </dl>

        <TrainingPanel hero={hero} />

        <h3>Expedition log</h3>
        {missions.length === 0 ? (
          <p className="quest-meta">No expeditions yet.</p>
        ) : (
          <ul className="log-list">
            {missions.map((m) => (
              <li key={m.id}>
                <Link to={`/quests/${m.questId}`}>{m.questTitle}</Link>
                <span className={`badge mission-badge-${m.status}`}>{MISSION_STATUS_LABELS[m.status]}</span>
              </li>
            ))}
          </ul>
        )}
      </article>
    </section>
  );
}
