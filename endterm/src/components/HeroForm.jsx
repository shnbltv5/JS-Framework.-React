import { useState } from "react";
import { HERO_CLASSES } from "../constants.js";
import { BIO_MAX, NAME_MAX, validateHero } from "../features/heroes/heroRules.js";

const EMPTY = { name: "", heroClass: "warrior", bio: "" };

/**
 * One form for both "create" and "edit".
 * initial = a hero -> edit mode; onSubmit returns true when the save worked.
 */
export default function HeroForm({ initial, saving, disabled, onSubmit, onCancel }) {
  const [form, setForm] = useState(
    initial ? { name: initial.name, heroClass: initial.heroClass, bio: initial.bio } : EMPTY,
  );
  const [errors, setErrors] = useState({});
  const editing = Boolean(initial);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined })); // the field was fixed
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateHero(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const saved = await onSubmit(form);
    if (saved && !editing) setForm(EMPTY); // ready for the next hero
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <h2>{editing ? `Edit ${initial.name}` : "Recruit a hero"}</h2>

      <div className="form-row">
        <label className="field">
          Name
          <input name="name" value={form.name} onChange={handleChange} maxLength={NAME_MAX} autoComplete="off" />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </label>

        <label className="field">
          Class
          <select name="heroClass" value={form.heroClass} onChange={handleChange}>
            {Object.entries(HERO_CLASSES).map(([value, heroClass]) => (
              <option key={value} value={value}>
                {heroClass.emoji} {heroClass.label}
              </option>
            ))}
          </select>
          {errors.heroClass && <span className="field-error">{errors.heroClass}</span>}
        </label>
      </div>

      <label className="field">
        <span className="field-head">
          Bio <span className="muted">(optional)</span>
          <span className={form.bio.trim().length > BIO_MAX ? "counter is-over" : "counter"}>
            {form.bio.trim().length}/{BIO_MAX}
          </span>
        </span>
        <textarea name="bio" rows={2} value={form.bio} onChange={handleChange} />
        {errors.bio && <span className="field-error">{errors.bio}</span>}
      </label>

      <p className="muted class-hint">
        {form.heroClass === "cleric"
          ? "Clerics heal the team: +10% chance on any quest."
          : `Strong in ${HERO_CLASSES[form.heroClass].strongIn.join(" and ")}: +2 power there.`}
      </p>

      <div className="form-actions">
        <button type="submit" className="btn" disabled={saving || disabled}>
          {saving ? "Saving..." : editing ? "Save changes" : "Recruit hero"}
        </button>
        {editing && (
          <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
