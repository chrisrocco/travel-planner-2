import type { LegId, TravelSegmentId, TripId } from "./ids";
import type {
  GeoPoint,
  LocalDate,
  LocalDateTime,
  Timestamp,
} from "./primitives";
import type { Place } from "./place";
import type { TripEvent } from "./event";
import type { NoteBlock } from "./note";

/**
 * Shared fields across all leg kinds. Both StayLeg and TravelLeg carry
 * places, events, and notes — a road-trip day wants stops, gas-ups, and
 * playlist notes just like a stay leg does.
 */
type LegBase = {
  id: LegId;
  tripId: TripId;

  title: string;
  order: number;

  startDate: LocalDate;
  endDate: LocalDate;

  places: Place[];
  events: TripEvent[];
  notes: NoteBlock[];

  createdAt: Timestamp;
  updatedAt: Timestamp;
};

/** A leg where the group is based somewhere for a span of time. */
export type StayLeg = LegBase & {
  kind: "stay";
  /** Anchor location — used for map centering and default Places search. */
  anchor?: GeoPoint;
  anchorLabel?: string;
};

/** A leg that describes getting from one place to another. */
export type TravelLeg = LegBase & {
  kind: "travel";
  segments: TravelSegment[];
};

export type Leg = StayLeg | TravelLeg;

export type TravelMode =
  | "flight"
  | "train"
  | "bus"
  | "car"
  | "ferry"
  | "walk"
  | "other";

export type TravelSegment = {
  id: TravelSegmentId;
  legId: LegId;
  order: number;

  mode: TravelMode;

  fromLabel?: string;
  toLabel?: string;
  fromLocation?: GeoPoint;
  toLocation?: GeoPoint;

  departure?: LocalDateTime;
  arrival?: LocalDateTime;

  carrier?: string;
  /** Flight number, train number, etc. */
  identifier?: string;
  confirmationNumber?: string;

  notes?: string;
};
