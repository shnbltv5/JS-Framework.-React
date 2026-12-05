import { Link } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import boardImage from "../assets/quest-board.svg";

const SECTIONS = [
  { to: "/quests", title: "Quests", text: "Search, filter and sort 120 guild contracts, or post your own." },
  { to: "/heroes", title: "Heroes", text: "Recruit up to 12 heroes. They level up on expeditions and in the training hall.", authOnly: true },
  { to: "/expeditions", title: "Expeditions", text: "Send a team of up to 3 heroes on an open quest and collect gold.", authOnly: true },
  { to: "/bestiary", title: "Bestiary", text: "334 monsters from a public API. Pages you open stay available offline." },
  { to: "/dashboard", title: "Dashboard", text: "See rewards, difficulty and progress across all regions." },
  { to: "/about", title: "About", text: "How the project is built and which routes it has." },
];

export default function Home() {
  const { user } = useAuth();
  // A guest sees only the sections that work without an account
  const sections = SECTIONS.filter((section) => !section.authOnly || user);

  return (
    <section>
      <div className="hero">
        <div className="hero-text">
          <h2>Welcome to the guild hall, adventurer</h2>
          <p className="muted">
            Guildmaster puts you in charge of a fantasy guild. Recruit heroes, pick a quest that
            fits their level, send a team, let them rest after the road and spend the gold you
            earn on training. Every search and filter
            is saved in the link, so you can share it, refresh the page or go back without losing anything.
          </p>
          <div className="form-actions">
            <Link to="/quests" className="btn">
              Browse quests
            </Link>
            {user ? (
              <Link to="/heroes" className="btn btn-ghost">
                Recruit heroes
              </Link>
            ) : (
              <Link to="/signup" className="btn btn-ghost">
                Join the guild
              </Link>
            )}
          </div>
        </div>
        <img src={boardImage} alt="A wooden quest board with pinned scrolls" className="hero-image" />
      </div>

      <div className="feature-grid">
        {sections.map((section) => (
          <Link key={section.to} to={section.to} className="feature">
            <h3>{section.title} →</h3>
            <p>{section.text}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
