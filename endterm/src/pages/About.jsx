import { Link } from "react-router";

const ROUTES = [
  { path: "/", page: "Home" },
  { path: "/about", page: "About" },
  { path: "/quests", page: "Quests list" },
  { path: "/quests/:id", page: "Quest details" },
  { path: "/dashboard", page: "Dashboard" },
  { path: "/bestiary", page: "Bestiary (public API)" },
  { path: "/bestiary/:index", page: "Monster details" },
  { path: "/login", page: "Login (guests only)" },
  { path: "/signup", page: "Sign up (guests only)" },
  { path: "/profile", page: "Profile, gold, favorites (logged-in users only)" },
  { path: "/heroes", page: "Heroes CRUD (logged-in users only)" },
  { path: "/heroes/:id", page: "Hero details (logged-in users only)" },
  { path: "/expeditions", page: "Expeditions (logged-in users only)" },
  { path: "/offline", page: "Offline page (static, precached)" },
  { path: "*", page: "Not Found (404)" },
];

const FEATURES = [
  "120 quests: search, 5 filters, 7 sort options, page size and pagination — all saved in the URL",
  "Quest details by id with 9 fields, favorites with a personal note",
  "Heroes: create, edit, delete with validation, saved in Firestore for every user",
  "Expeditions: send 1–3 heroes on an open quest; the quest status changes, heroes get XP and levels, you get gold",
  "Rest: after an expedition heroes rest 10 s (25 s when wounded after a defeat); a cleric halves it",
  "Training hall: spend gold to give a hero +50 XP; gold and XP change together in one Firestore batch",
  "Dashboard with statistics, breakdowns, a region filter and your guild's numbers",
  "Profile with account info, gold, favorites and expedition history",
  "Firebase Authentication: email/password with strong password rules, Google, persistent sessions",
  "Protected pages: profile, heroes, expeditions; guests are sent to the login page",
  "Redux Toolkit: quests, dashboard, bestiary, profile, heroes, expeditions, favorites and toasts slices",
  "Loading, error, empty and not-found states; outdated requests are cancelled",
  "Search waits for a pause in typing (debounce) before loading",
  "Lazy-loaded pages and a custom 404 page",
  "Installable PWA: app shell precache, saved pages and API data, offline page, Firestore offline cache",
  "Online/offline indicator and a button to update to a new version",
  "Responsive layout from 320px with a mobile menu",
];

export default function About() {
  return (
    <section className="about">
      <div className="box about-intro">
        <h2>About the project</h2>
        <p>
          Guildmaster is a fantasy guild manager. It started as my midterm quest board for the
          React course and was extended with React Router, Firebase Authentication, a Progressive
          Web App and Redux Toolkit. For the end-term project it became a small management game:
          a guild of heroes saved in Firestore, expeditions that connect heroes with quests, rest
          after every expedition and a training hall where earned gold turns into experience.
        </p>
        <p className="about-author">Made by Aidana Shynbulatova · React course, Fall 2026</p>
        <p>
          More about me:{" "}
          <a href="https://shnbltv5.github.io/JS-Framework.-React/" target="_blank" rel="noreferrer">
            my About Me page
          </a>
        </p>
      </div>

      <div className="about-grid">
        <div className="box">
          <h3>Features</h3>
          <ul className="check-list">
            {FEATURES.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </div>

        <div className="box">
          <h3>Routes</h3>
          <table className="routes-table">
            <thead>
              <tr>
                <th>Path</th>
                <th>Page</th>
              </tr>
            </thead>
            <tbody>
              {ROUTES.map((route) => (
                <tr key={route.path}>
                  <td>
                    <code>{route.path}</code>
                  </td>
                  <td>{route.page}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="box">
        <h3>Built with</h3>
        <p>
          React 18, Redux Toolkit, React Router, Firebase Authentication, Cloud Firestore, Vite and plain CSS.
          Heroes, expeditions, favorites and gold are saved in Firestore under <code>users/&#123;uid&#125;</code>.
          The quest data comes
          from a simulated async API (<code>services/service.js</code>) with random delays and{" "}
          <code>localStorage</code>. Quests, the dashboard and the bestiary are kept in a Redux store
          (<code>src/store</code>, <code>src/features</code>). The
          Bestiary uses the public <a href="https://www.dnd5eapi.co" target="_blank" rel="noreferrer">D&amp;D 5e API</a>.
          The service worker (<code>sw/service-worker.js</code>) caches the app shell, pages, API data and fonts.
        </p>
      </div>

      <Link to="/quests" className="btn">
        Go to the quests
      </Link>
    </section>
  );
}
