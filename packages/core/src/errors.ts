/** The thing asked for does not exist, or belongs to someone else. */
export class NotFoundError extends Error {}
/** The request is valid but the current state does not allow it (e.g. submitting twice). */
export class ConflictError extends Error {}
