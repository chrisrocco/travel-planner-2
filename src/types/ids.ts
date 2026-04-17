/**
 * Branded ID types. A branded string prevents passing, say, a UserId where a
 * TripId is expected — they're all strings at runtime, but the type system
 * treats them as distinct.
 */

type Brand<T, B extends string> = T & { readonly __brand: B };

export type UserId = Brand<string, "UserId">;
export type TripId = Brand<string, "TripId">;
export type LegId = Brand<string, "LegId">;
export type PlaceId = Brand<string, "PlaceId">;
export type EventId = Brand<string, "EventId">;
export type NoteId = Brand<string, "NoteId">;
export type TravelSegmentId = Brand<string, "TravelSegmentId">;
