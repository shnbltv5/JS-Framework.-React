import { MAX_LEVEL, XP_PER_LEVEL } from "../constants.js";
import { xpInLevel } from "../features/expeditions/expeditionRules.js";

export default function XpBar({ hero }) {
  const value = xpInLevel(hero);
  const maxed = hero.level >= MAX_LEVEL;
  return (
    <div className="xp">
      <div className="xp-label">
        <span>Level {hero.level}</span>
        <span>{maxed ? "Max level" : `${value} / ${XP_PER_LEVEL} XP`}</span>
      </div>
      <div className="bar-track" role="progressbar" aria-label="Experience" aria-valuemin={0} aria-valuemax={XP_PER_LEVEL} aria-valuenow={value}>
        <div className="bar-fill" style={{ width: `${(value / XP_PER_LEVEL) * 100}%` }} />
      </div>
    </div>
  );
}
