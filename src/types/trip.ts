import type { TripId, UserId } from "./ids";
import type { Timestamp } from "./primitives";
import type { Leg } from "./leg";

export type CollaboratorRole = "owner" | "editor" | "viewer";

export type Collaborator = {
  userId: UserId;
  role: CollaboratorRole;
  invitedAt: Timestamp;
};

/**
 * A Trip is the "guest list + an ordered array of Legs". Start/end dates are
 * derived from the legs and are not stored on the trip itself.
 */
export type Trip = {
  id: TripId;
  title: string;
  description?: string;
  coverImageUrl?: string;

  ownerId: UserId;
  collaborators: Collaborator[];

  legs: Leg[];

  createdAt: Timestamp;
  updatedAt: Timestamp;
};
