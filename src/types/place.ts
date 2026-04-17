import type { LegId, PlaceId } from "./ids";
import type {
  GeoPoint,
  LocalDateTime,
  Money,
  Timestamp,
} from "./primitives";

export type PlaceStatus = "idea" | "confirmed";
export type PriceRange = "$" | "$$" | "$$$" | "$$$$";

type PlaceBase = {
  id: PlaceId;
  legId: LegId;

  title: string;

  // Cached from Google Places so we don't refetch on every render.
  googlePlaceId?: string;
  location?: GeoPoint;
  address?: string;
  photoUrl?: string;

  url?: string;
  /** Short one-liner; long-form notes go in a NoteBlock. */
  notes?: string;
  priceRange?: PriceRange;

  status: PlaceStatus;

  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type LodgingType =
  | "hotel"
  | "airbnb"
  | "hostel"
  | "home_rental"
  | "other";

export type LodgingPlace = PlaceBase & {
  kind: "lodging";
  lodgingType?: LodgingType;
  checkIn?: LocalDateTime;
  checkOut?: LocalDateTime;
  confirmationNumber?: string;
  pricePerNight?: Money;
};

export type FoodPlace = PlaceBase & {
  kind: "food";
  cuisine?: string;
  reservationTime?: LocalDateTime;
};

export type ActivityPlace = PlaceBase & {
  kind: "activity";
  durationMinutes?: number;
};

export type GenericPlace = PlaceBase & {
  kind: "generic";
};

export type Place = LodgingPlace | FoodPlace | ActivityPlace | GenericPlace;

export type PlaceKind = Place["kind"];
