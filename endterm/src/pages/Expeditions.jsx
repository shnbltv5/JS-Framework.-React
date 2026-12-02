import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useExpeditions } from "../hooks/useExpeditions.js";
import { useOnlineStatus } from "../hooks/useOnlineStatus.js";
import { useSelector } from "react-redux";
import { selectHeroes } from "../features/heroes/heroesSelectors.js";
import { useNow } from "../hooks/useNow.js";
import MissionCard from "../components/MissionCard.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import CachedNotice from "../components/CachedNotice.jsx";

const RESULT_FILTERS = [
  { value: "all", label: "All" },
  { value: "success", label: "Victories" },
  { value: "failed", label: "Defeats" },
];

// Protected page: expeditions on the road and the history of finished ones
export default function Expeditions() {
  const { status, error, fromCache, active, finished, stats, finishingId, finish, retry } = useExpeditions();
  const isOnline = useOnlineStatus();
  const now = useNow(active.length > 0); // the timer runs only while somebody is on the road
  const [result, setResult] = useState("all");
  const heroes = useSelector(selectHeroes);

  const history = useMemo(
    () => (result === "all" ? finished : finished.filter((m) => m.status === result)),
    [finished, result],
  );

  if (status === "loading") return <StatusMessage variant="loading" title="Reading the expedition log..." />;
  if (status === "failed") {
    return <StatusMessage variant="error" title="Could not load expeditions" text={error.message} actionLabel="Try again" onAction={retry} />;
  }

  return (
    <section className="expeditions">
      <div className="toolbar">
        <h2>Expeditions</h2>
        <Link to="/quests?status=open" className="btn btn-ghost">
          Find an open quest
        </Link>
      </div>

      {fromCache && <CachedNotice />}
      {!isOnline && active.length > 0 && (
        <p className="cached-notice">You are offline: results can be collected when the connection is back.</p>
      )}

      <div className="stats">
        <div className="stat">
          <span>On the road</span>
          <strong>{stats.active}</strong>
        </div>
        <div className="stat">
          <span>Victories</span>
          <strong>{stats.won}</strong>
        </div>
        <div className="stat">
          <span>Defeats</span>
          <strong>{stats.lost}</strong>
        </div>
        <div className="stat">
          <span>Win rate</span>
          <strong>{stats.winRate === null ? "—" : `${stats.winRate}%`}</strong>
        </div>
      </div>

      <h3 className="section-title">On the road</h3>
      {active.length === 0 ? (
        <StatusMessage
          variant="empty"
          title="Nobody is on the road"
          text="Open a quest with the status “Open” and send up to three heroes there."
        />
      ) : (
        <div className="grid">
          {active.map((mission) => (
            <MissionCard
              key={mission.id}
              mission={mission}
              heroes={heroes}
              now={now}
              finishing={finishingId === mission.id}
              disabled={!isOnline}
              onFinish={finish}
            />
          ))}
        </div>
      )}

      <div className="toolbar section-title">
        <h3>History</h3>
        <div className="chips" role="group" aria-label="Filter history">
          {RESULT_FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              className={result === f.value ? "chip is-active" : "chip"}
              aria-pressed={result === f.value}
              onClick={() => setResult(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      {history.length === 0 ? (
        <StatusMessage variant="empty" title="No finished expeditions here yet" />
      ) : (
        <div className="grid">
          {history.map((mission) => (
            <MissionCard key={mission.id} mission={mission} now={now} />
          ))}
        </div>
      )}
    </section>
  );
}
