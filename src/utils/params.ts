import { HttpError } from './httpError.js';

export function parsePositiveId(rawId: string, label = 'ID'): number {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, `Invalid ${label}`);
  }
  return id;
}
