export const PAGE_SIZE = 9; // default page size
export const PAGE_SIZES = [6, 9, 12, 24];

export const REGIONS = [
  "Crystal Highlands",
  "Shadow Marsh",
  "Ember Desert",
  "Frost Peaks",
  "Sunken Coast",
  "Iron Citadel",
];

export const STATUS_LABELS = {
  open: "Open",
  active: "In progress",
  completed: "Completed",
};

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "rewardDesc", label: "Reward: high to low" },
  { value: "rewardAsc", label: "Reward: low to high" },
  { value: "difficultyDesc", label: "Difficulty: hardest first" },
  { value: "difficultyAsc", label: "Difficulty: easiest first" },
  { value: "title", label: "Title A–Z" },
  { value: "durationAsc", label: "Duration: shortest first" },
];

// Filter "reward from": minimum reward in gold
export const REWARD_OPTIONS = [
  { value: "200", label: "200g or more" },
  { value: "300", label: "300g or more" },
  { value: "400", label: "400g or more" },
  { value: "500", label: "500g or more" },
];

// Filter "duration": groups of days
export const DURATION_OPTIONS = [
  { value: "short", label: "Short (1–3 days)", min: 1, max: 3 },
  { value: "medium", label: "Medium (4–7 days)", min: 4, max: 7 },
  { value: "long", label: "Long (8+ days)", min: 8, max: Infinity },
];

// Status buttons on the quest page. "open -> active" and "active -> completed/open"
// happen only through expeditions (features/expeditions), so a quest with a team on it
// cannot be completed by a click.
export const TRANSITIONS = {
  open: [],
  active: [],
  completed: [{ to: "open", label: "Reopen quest" }],
};

export const INITIAL_FILTERS = {
  search: "",
  region: "all",
  difficulty: "all",
  status: "all",
  minReward: "all",
  duration: "all",
  sort: "newest",
};

const AVATARS = ["🗡️", "🛡️", "🏹", "🔥", "❄️", "🌊", "📜", "🐉"];

// Stable icon for a quest, derived from its id
export function avatarFor(id) {
  return AVATARS[id % AVATARS.length];
}

// 1-2 easy, 3 medium, 4-5 hard (used for card colour)
export function difficultyTier(level) {
  if (level <= 2) return "easy";
  if (level === 3) return "medium";
  return "hard";
}

// ---------- heroes and expeditions ----------

// strongIn: in these regions the hero is worth +2 power. Clerics heal the team instead (+10% chance).
export const HERO_CLASSES = {
  warrior: { label: "Warrior", emoji: "⚔️", strongIn: ["Iron Citadel", "Ember Desert"] },
  mage: { label: "Mage", emoji: "🔮", strongIn: ["Crystal Highlands", "Frost Peaks"] },
  ranger: { label: "Ranger", emoji: "🏹", strongIn: ["Shadow Marsh", "Sunken Coast"] },
  cleric: { label: "Cleric", emoji: "✨", strongIn: [] },
};

// "resting" is not saved in Firestore: a hero is resting while restUntil is in the future
export const HERO_STATUS_LABELS = {
  ready: "Ready",
  "on-mission": "On expedition",
  resting: "Resting",
};

export const MAX_HEROES = 12; // places in the guild hall
export const MAX_TEAM = 3; // heroes in one expedition
export const MAX_LEVEL = 10;
export const XP_PER_LEVEL = 100;
export const DAY_MS = 5000; // one quest day lasts 5 seconds, so a demo expedition is short

// After an expedition heroes rest before the next one: longer after a defeat (they are wounded).
// A cleric in the team heals everybody, so the rest is two times shorter.
export const REST_MS = { success: 10_000, failed: 25_000 };

// Training in the guild hall: gold -> experience
export const TRAIN_XP = 50;
export const TRAIN_COST_PER_LEVEL = 100; // a level 3 hero costs 300 gold to train

export const MISSION_STATUS_LABELS = {
  "in-progress": "On the road",
  success: "Victory",
  failed: "Defeat",
};
