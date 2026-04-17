/**
 * Primitive shared types. Kept as string aliases for clarity; we may later
 * swap to richer types (e.g. Temporal.PlainDate) once that lands.
 */

/** "YYYY-MM-DD" */
export type LocalDate = string;

/** "HH:mm" (24-hour) */
export type LocalTime = string;

/** "YYYY-MM-DDTHH:mm" (no timezone) */
export type LocalDateTime = string;

/** ISO 8601 UTC timestamp */
export type Timestamp = string;

export type GeoPoint = { lat: number; lng: number };

export type Money = {
  /** Amount in smallest unit (cents, yen, etc.) */
  amountMinor: number;
  /** ISO 4217 currency code */
  currency: string;
};

/**
 * Opaque JSON blob for a rich-text editor document. The editor is not yet
 * picked (ProseMirror / Lexical / Tiptap); we'll pin the schema later.
 */
export type RichText = unknown;
