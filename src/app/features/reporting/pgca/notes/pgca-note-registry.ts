import { PGCA_NOTES_1_4 } from '../models/pgca-notes.model';
import { PGCA_NOTES_05_08 } from '../models/pgca-notes-05-08.model';
import { PGCA_NOTES_09_12 } from '../models/pgca-notes-09-12.model';
import { PGCA_NOTES_13_16 } from '../models/pgca-notes-13-16.model';
import { PGCA_NOTES_17_20 } from '../models/pgca-notes-17-20.model';
import { PGCA_NOTES_21_28 } from '../models/pgca-notes-21-28.model';
import { PGCA_NOTES_29_35 } from '../models/pgca-notes-29-35.model';
import { PGCA_NOTES_36_42 } from '../models/pgca-notes-36-42.model';
import { PGCA_NOTES_43_49 } from '../models/pgca-notes-43-49.model';
import type { PgcaNote } from '../models/pgca-notes.model';

export const PGCA_NOTES_ALL: readonly PgcaNote[] = [
  ...PGCA_NOTES_1_4,
  ...PGCA_NOTES_05_08,
  ...PGCA_NOTES_09_12,
  ...PGCA_NOTES_13_16,
  ...PGCA_NOTES_17_20,
  ...PGCA_NOTES_21_28,
  ...PGCA_NOTES_29_35,
  ...PGCA_NOTES_36_42,
  ...PGCA_NOTES_43_49,
] as const;

export function getNoteByNumber(n: number): PgcaNote | undefined {
  return PGCA_NOTES_ALL.find(note => note.number === n);
}

export function getNotesByCategory(category: PgcaNote['category']): readonly PgcaNote[] {
  return PGCA_NOTES_ALL.filter(note => note.category === category);
}
