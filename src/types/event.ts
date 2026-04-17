import type { EventId, LegId, PlaceId } from "./ids";
import type { LocalDate, LocalTime, Timestamp } from "./primitives";

/**
 * Named `TripEvent` (not `Event`) to avoid collision with the built-in DOM
 * `Event` type in browser contexts.
 */
export type TripEvent = {
  id: EventId;
  legId: LegId;

  /** Must fall within the parent leg's date range. */
  date: LocalDate;
  /** true → renders at the top of the day, ignoring startTime/endTime. */
  allDay: boolean;
  /** Required when !allDay. */
  startTime?: LocalTime;
  endTime?: LocalTime;
  /** Position within the day. All-day and timed events are ordered separately. */
  order: number;

  title: string;
  /** Optional link to a Place in the same leg. */
  placeId?: PlaceId;
  notes?: string;

  createdAt: Timestamp;
  updatedAt: Timestamp;
};
