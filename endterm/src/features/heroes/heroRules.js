// Rules for a hero form. Used twice: by the form (errors under the fields)
// and by the service before saving (nobody can save bad data, even without the form).
import { HERO_CLASSES } from "../../constants.js";

export const NAME_MIN = 2;
export const NAME_MAX = 20;
export const BIO_MAX = 140;

const NAME_PATTERN = /^[\p{L}][\p{L} '-]*$/u; // letters, spaces, - and '

/** Returns { field: message } — an empty object means the data is valid. */
export function validateHero({ name, heroClass, bio }) {
  const errors = {};
  const cleanName = name.trim();

  if (cleanName.length < NAME_MIN || cleanName.length > NAME_MAX) {
    errors.name = `Name must be ${NAME_MIN}–${NAME_MAX} characters.`;
  } else if (!NAME_PATTERN.test(cleanName)) {
    errors.name = "Use letters, spaces, - and ' only.";
  }
  if (!HERO_CLASSES[heroClass]) errors.heroClass = "Choose a class.";
  if (bio.trim().length > BIO_MAX) errors.bio = `Bio must be at most ${BIO_MAX} characters.`;

  return errors;
}
