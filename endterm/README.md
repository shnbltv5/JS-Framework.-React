# Guildmaster — End-term project

Guildmaster is a fantasy guild manager built with React. The user is the head of a guild: browses 120
guild quests, recruits heroes, sends teams on expeditions and collects gold. After the road the heroes
need rest (longer when they come back wounded), and the gold can be spent in the training hall to make
heroes stronger. The user can also save favorite quests with a personal note.
The app is an installable PWA and works offline.

**What makes it different:** a full game loop on top of CRUD —
quest → team → chance → expedition → result → gold → training → stronger team → harder quests.

- **Deployed app:** https://YOUR-PROJECT.vercel.app  ← _replace with the Vercel link_
- **Repository:** https://github.com/shnbltv5/JS-Framework.-React (folder `endterm`)
- **Author:** Aidana Shynbulatova — React course, Fall 2026

## Features

| Area | What is implemented |
| ---- | ------------------- |
| Quests (primary entity) | 120 records. Search, **5 filters** (region, difficulty, status, reward from, duration), **7 sort options**, pagination, **page size**. Everything is in the URL, so it survives refresh and Back/Forward. Quest details page with 9 fields. A form for posting a new quest. |
| Heroes (secondary entity) | **Full CRUD in Firestore**: create, list, details (`/heroes/:id`), edit, delete. Validation in the form and in the service: name 2–20 letters, unique name, class, bio up to 140 characters, at most 12 heroes. Loading, error, empty and success (toast) states. |
| Expeditions (business operation) | Choose 1–3 ready heroes on an **open** quest and see the chance of success. Then the team is sent: the quest becomes **In progress** and the heroes become **On expedition**. When the team is back, the result is rolled. A **victory** makes the quest **Completed**, gives the quest reward in gold and 30 XP × difficulty to each hero. A **defeat** makes the quest **Open** again and gives 10 XP. Heroes level up every 100 XP, up to level 10. |
| Rest | After an expedition the team rests **10 s** after a victory and **25 s** after a defeat (wounded). A cleric in the team halves the rest. A resting hero cannot be sent again. The time is saved as `restUntil`, the "Resting" state is calculated from it. |
| Training hall (second business operation) | On the hero page the user pays **level × 100 gold** and the hero gets **+50 XP**. The gold and the XP change in **one Firestore `writeBatch`**: gold is never lost without XP. |
| Animations | The team walks along the road to the castle and jumps when it is back; heroes on an expedition march, resting heroes sleep ("zz"); gold in the NavBar pops with a flying +235g / −100g; a trophy stamp for a victory. CSS only, turned off with `prefers-reduced-motion`. |
| Favorites | Add or remove a quest and write a personal note. A guest's favorites are saved on the device; after login they move into the account. |
| Profile | Account info, gold, heroes, expedition results, favorites with notes, recent expeditions. |
| Dashboard | 6 statistics, breakdowns by status, difficulty and region, the richest rewards, a region filter in the URL. Links open the filtered quest list. A logged-in user also sees "Your guild": gold, win rate and heroes by class. |
| Bestiary | A third data source: the public [D&D 5e API](https://www.dnd5eapi.co), with a list, details and offline cache. |
| Auth | Firebase email/password and Google sign-in. Sign-up checks the email, a password of **8+ characters with a number and a special character**, and that both passwords match. The session persists. Profile, Heroes and Expeditions are **protected** routes. |
| PWA | Manifest, service worker, app shell precache, network-first and cache-first strategies, a Firestore offline cache, an offline page, an online/offline indicator and an update prompt. |

## Tech stack

React 18 · React Router 7 · Redux Toolkit + React Redux · Firebase Authentication · Cloud Firestore ·
Vite 5 · plain CSS · a hand-written service worker.

## Setup

```bash
git clone https://github.com/shnbltv5/JS-Framework.-React.git
cd JS-Framework.-React/endterm
npm install
cp .env.example .env.local      # then fill in the 4 values (see below)
npm run dev                     # http://localhost:5173
npm run build && npm run preview  # production build with the service worker: http://localhost:4173
```

### Environment variables

Create `.env.local` in the `endterm` folder. The values are in Firebase Console → Project settings →
General → Your apps → SDK setup and configuration. Never commit `.env.local`; it is listed in `.gitignore`.

| Variable | Meaning |
| -------- | ------- |
| `VITE_FIREBASE_API_KEY` | Web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | `<project-id>.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project id (used by Firestore) |
| `VITE_FIREBASE_APP_ID` | Web app id |

### Firebase setup

1. **Authentication → Sign-in method:** enable **Email/Password** and **Google**.
2. **Authentication → Settings → Authorized domains:** add the Vercel domain.
3. **Firestore Database → Create database** (production mode), then **Rules**: paste the rules from
   [`firestore.rules`](./firestore.rules) and click **Publish**:

```
match /users/{userId}/{document=**} {
  allow read, write: if request.auth != null && request.auth.uid == userId;
}
```

Every user can read and write only their own folder `users/{uid}`. Nobody can see another user's data.

### Deploy (Vercel)

Root Directory: `endterm`, Framework: Vite, add the 4 environment variables. `vercel.json` sends every
route to `index.html` (SPA), `/offline` to `offline.html`, and serves `sw.js` with `Cache-Control: no-cache`.

## Routes

| Route | Page | Access |
| ----- | ---- | ------ |
| `/` | Home | everyone |
| `/about` | About | everyone |
| `/quests` | Quests list (search, filters, sort, pagination) | everyone |
| `/quests/:id` | Quest details + expedition + favorite | everyone (expedition needs login) |
| `/dashboard` | Dashboard | everyone |
| `/bestiary`, `/bestiary/:index` | Monsters from the public API | everyone |
| `/login`, `/signup` | Login, Sign up | guests only |
| `/profile` | Profile, gold, favorites, recent expeditions | **logged-in only** |
| `/heroes` | Heroes management (CRUD) | **logged-in only** |
| `/heroes/:id` | Hero details | **logged-in only** |
| `/expeditions` | Expeditions on the road and history | **logged-in only** |
| `/offline` | Offline page (static, precached) | everyone |
| `*` | Custom 404 | everyone |

All routes are nested in one `RootLayout` (NavBar, offline banner, toasts, footer).
Every page except Home is **lazy-loaded** with `React.lazy` + `Suspense`.

## Project structure

```
endterm/
├── firestore.rules            security rules for Firestore
├── sw/                        service worker + Vite plugin that writes the precache list
├── public/                    manifest, icons, offline.html
└── src/
    ├── pages/                 one file per route
    ├── components/            reusable UI: cards, forms, panels, StatusMessage, Toasts, XpBar...
    ├── layouts/RootLayout.jsx shared layout
    ├── hooks/                 custom hooks
    ├── features/              Redux slices, thunks, selectors and pure game rules
    ├── services/              all data access: quest API, Firestore, public API, localStorage
    ├── context/AuthContext.jsx
    ├── store/index.js         configureStore
    ├── styles/                CSS
    └── pwa/registerServiceWorker.js
```

UI components never use `localStorage` or Firebase directly. They call hooks, hooks dispatch thunks,
and thunks call the services.

## API documentation

All service functions are `async` and return Promises. Errors are `NotFoundError`, `OfflineError`,
`ValidationError` (`services/errors.js`) or a normal `Error`. Thunks turn them into `{ message, kind }`.

### Quest API — `src/services/service.js` (simulated server)

A fake API with a random delay of 300–900 ms. The seed is `src/data/quests.json` (120 quests), saved in
`localStorage` (`guild-quest-board:quests:v1`). Requests can be cancelled with an `AbortSignal`.

| Function | Parameters | Returns |
| -------- | ---------- | ------- |
| `getQuests(params, { signal })` | `search`, `region`, `difficulty` (1–5), `status`, `minReward` (200/300/400/500), `duration` (short/medium/long), `sort`, `page`, `pageSize` (6/9/12/24) | `{ items, total, totalPages, page }` |
| `getQuest(id, { signal })` | id from the URL | `Quest`, or `NotFoundError` for a wrong or missing id |
| `getAllQuests({ signal })` | — | `Quest[]` (for the dashboard) |
| `createQuest(data)` | title, region, difficulty, reward, durationDays, giver, description | `Quest` (the title must be unique) |
| `updateQuestStatus(id, status)` | `open` / `active` / `completed` | `Quest` |

Sort values: `newest`, `rewardDesc`, `rewardAsc`, `difficultyDesc`, `difficultyAsc`, `title`, `durationAsc`.

```ts
Quest {
  id: number; title: string; description: string; region: string; giver: string;
  difficulty: 1-5; reward: number; durationDays: number;
  status: "open" | "active" | "completed"; createdAt: string (ISO)
}
```

URL example: `/quests?search=dragon&region=Frost+Peaks&difficulty=4&status=open&minReward=300&duration=long&sort=rewardDesc&page=2&pageSize=12`

### Firestore — personal data of a user

| Path | Model | Service |
| ---- | ----- | ------- |
| `users/{uid}` | `Profile` | `services/profileApi.js` |
| `users/{uid}/heroes/{heroId}` | `Hero` | `services/heroesApi.js` |
| `users/{uid}/missions/{missionId}` | `Mission` | `services/missionsApi.js` |
| `users/{uid}/favorites/{questId}` | `Favorite` | `services/favoritesApi.js` |

```ts
Profile  { gold: number }

Hero     { id; name: string (2–20, unique); heroClass: "warrior" | "mage" | "ranger" | "cleric";
           bio: string (≤140); level: 1-10; xp: number; status: "ready" | "on-mission";
           missionId: string | null; restUntil: number; createdAt: number; updatedAt: number }

Mission  { id; questId: number; questTitle; region; questDifficulty; questReward;
           heroIds: string[]; heroNames: string[]; chance: 0.1-0.95;
           startedAt: number; endsAt: number; status: "in-progress" | "success" | "failed";
           resolvedAt: number | null; goldEarned: number; xpEarned: number }

Favorite { questId: number; title; region; reward; note: string (≤200); addedAt: number; updatedAt: number }
```

Times are numbers (`Date.now()`), so the Redux state stays plain, serializable data.

| Function | What it does |
| -------- | ------------ |
| `getProfile(uid)` | the user's gold (0 for a new user) |
| `getHeroes(uid)` | all heroes, oldest first |
| `createHero(uid, { name, heroClass, bio })` | validates the data, the 12-hero limit and the unique name, then saves the hero |
| `updateHero(uid, id, { name, heroClass, bio })` | validates and saves; `NotFoundError` if the hero was deleted |
| `deleteHero(uid, id)` | `ValidationError` while the hero is on an expedition |
| `trainHero(uid, id)` | checks gold, level and status, then **one `writeBatch`**: hero +50 XP (new level) and gold `increment(-cost)` |
| `getMissions(uid)` | all expeditions, newest first |
| `startMission(uid, { quest, heroIds, chance })` | checks that the quest is open and the 1–3 heroes are ready, then **one `writeBatch`** saves the mission and sets the heroes to `on-mission` |
| `finishMission(uid, mission, outcome)` | **one `writeBatch`** saves the mission result, sets the heroes to `ready` with new XP, level and `restUntil`, and adds gold with `increment()` |
| `getFavorites(uid)` · `addFavorite(uid, quest)` · `updateNote(uid, questId, note)` · `removeFavorite(uid, questId)` | with `uid = null` (guest) they use `localStorage` (`services/guestFavorites.js`) |
| `mergeGuestFavorites(uid, accountFavorites)` | after login, copies the guest favorites into the account (one batch) |

Offline, reads come from the Firestore copy in IndexedDB (`persistentLocalCache`), and the page shows
"You are viewing saved data". Writes are blocked offline with a clear message (`requireOnline()`),
because Firestore would keep the Promise waiting until the connection is back.

### Public API — `src/services/bestiaryApi.js`

`getMonsters()` and `getMonster(index)` call `https://www.dnd5eapi.co/api/2014/monsters`. They return
`{ data, fromCache, cachedAt }`, where `fromCache` comes from the service worker headers.

## Business logic — expeditions

The game rules are pure functions in `src/features/expeditions/expeditionRules.js`:

- `heroPower(hero, region)` = level, +2 if the class is strong in that region
  (warrior: Iron Citadel, Ember Desert · mage: Crystal Highlands, Frost Peaks · ranger: Shadow Marsh, Sunken Coast)
- `successChance(heroes, quest)` = 50% + 7% × (team power − 2 × difficulty), +10% with a cleric,
  limited to 10–95%. The quest page calculates it with `useMemo`.
- `missionDuration(quest)` = `durationDays × 5 s`, so a demo expedition takes seconds.
- `missionRewards(mission, outcome)` · `levelFromXp(xp)` (100 XP per level, max 10).
- `restTime(outcome, heroes)` = 10 s after a victory, 25 s after a defeat, half with a cleric.
- `heroState(hero, now)` = `on-mission`, `resting` (while `restUntil` is in the future) or `ready`.
- `trainCost(hero)` = level × 100 gold.

The thunks in `features/expeditions/expeditionsThunks.js` connect both entities:
`startExpedition` saves the mission and heroes in Firestore, then sets the quest to `active` (quest API).
`finishExpedition` rolls the dice in the thunk (not in the reducer, which must stay pure), saves the
result, then sets the quest to `completed` or `open`. The quests, heroes, expeditions and profile slices
all react to these actions, so the quest page, heroes, the dashboard, the profile and the gold in the
NavBar change at once.

## State management

| State | Where | Why |
| ----- | ----- | --- |
| Logged-in user, auth loading | `AuthContext` | it comes from Firebase `onAuthStateChanged` |
| Quests, dashboard, bestiary | Redux (`quests`, `dashboard`, `bestiary`) | shared by many pages, cached for 60 s |
| Gold, heroes, expeditions, favorites | Redux (`profile`, `heroes`, `expeditions`, `favorites`) | personal data used on many pages |
| Toast messages | Redux (`toasts`) | any hook can show one |
| Filters, sort, page, page size | the URL (`useSearchParams`) | shareable, survives refresh, Back/Forward |
| Form fields, edit mode, class filter, selected team | `useState` in the component | only that component needs it |

- `useSessionSync` (called in `RootLayout`) dispatches `sessionChanged(uid)` after login or logout and
  loads that user's data. Every personal slice resets on `sessionChanged`. A thunk always gets the `uid`,
  so an answer that arrives for the previous user is ignored (`isForCurrentUser`).
- Duplicate and stale requests: thunk `condition` (no request while the data is loading or fresh),
  `AbortController` in effect cleanups, `requestId` checks in the quests slice, and buttons disabled
  while a request runs (a double click cannot start two expeditions).

### Custom hooks

| Hook | Type |
| ---- | ---- |
| `useDebouncedValue(value, delay)` | debounce for the search box (400 ms) |
| `useQuestList(params)`, `useQuest(id)`, `useDashboard`, `useMonsters`, `useMonster` | data fetching → `{ status, data, error, retry }` |
| `useQuestFilters()` | reads and writes search, filters, sort, page and page size in the URL |
| `useHeroes()` | hero CRUD and training with toasts |
| `useExpeditions()` | **business logic**: `start(quest, heroIds)`, `finish(mission)`, stats |
| `useFavorites()` | favorites and notes, guest or account |
| `useSessionSync()` | connects AuthContext with the Redux personal data |
| `useOnlineStatus()`, `useNow()` | online/offline state, a timer for expeditions |

## Progressive Web App

| Requests | Strategy |
| -------- | -------- |
| App shell (built JS/CSS, `index.html`, icons, manifest, `offline.html`) | precached on install, cache-first |
| Page navigation | network-first (4 s timeout) → saved page → `offline.html` |
| D&D API | network-first → cached copy (80 entries) |
| Images, Google Fonts | cache-first (40 files, 30 days) |
| Firebase Auth, Firestore | not touched by the service worker. Firestore has its own offline cache in IndexedDB |

- After a new deploy, the user sees **Update now**. The new worker activates with `SKIP_WAITING` and old caches are deleted.
- The NavBar shows **Online / Offline**, with a banner under the header.
- Pages visited before open offline with their data. Unvisited pages show the offline page.
- Install: the browser's install button, or "Add to Home Screen" on a phone.

## Testing checklist (what to show)

1. `/quests`: type in the search box, change the filters, sort and page size → the URL changes. Refresh and press Back.
2. Sign up with a weak password → the rules show what is missing.
3. `/heroes`: recruit 3 heroes, try an empty or duplicate name, edit one, delete one. Refresh → the data is still there.
4. Open an **Open** quest → choose heroes → the chance changes → **Send the team**. Quest = In progress, heroes = On expedition.
5. `/expeditions` → wait for the timer → **Collect results** → gold in the NavBar, XP on the heroes, quest Completed/Open.
6. The team is now **Resting** (badge with seconds) and is not in the team list. Open a hero → **Training hall** → pay gold → +50 XP, the gold in the NavBar goes down.
7. Add a favorite with a note → Profile. Log out → the personal data disappears. Log in → it is back.
8. DevTools → Network → Offline → visited pages and the saved heroes still open, and changes are disabled with a message.
