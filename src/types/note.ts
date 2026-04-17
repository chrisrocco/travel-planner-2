import type { LegId, NoteId } from "./ids";
import type { RichText, Timestamp } from "./primitives";

export type NoteBlock = {
  id: NoteId;
  legId: LegId;
  order: number;

  /** Rich-text editor JSON. Editor not yet chosen — see primitives.ts. */
  content: RichText;

  createdAt: Timestamp;
  updatedAt: Timestamp;
};
