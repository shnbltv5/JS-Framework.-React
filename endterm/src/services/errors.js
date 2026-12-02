// Error types shared by all services. The name is kept in Redux (errors are stored as
// plain objects { message, kind }), so the UI can tell them apart — see features/shared.js.

/** The thing with this id does not exist (wrong id in the URL, deleted item). */
export class NotFoundError extends Error {
  name = "NotFoundError";
}

/** There is no internet and the data is not saved on this device. */
export class OfflineError extends Error {
  name = "OfflineError";
}

/** The data breaks a rule (empty name, too many heroes, quest is not open...). */
export class ValidationError extends Error {
  name = "ValidationError";
}
