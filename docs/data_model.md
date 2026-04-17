# Trip Data Model

**Status:** Draft v0.3
**Last updated:** 2026-04-16

Scope: the foundational data types for a Trip. Implementation-agnostic — types are shown in TypeScript-ish pseudocode for clarity; actual storage (SQL tables, document DB, etc.) is a later decision.

---

## 1. Conceptual overview

> **Core framing:** a Trip is just a *guest list* + an ordered array of *Legs*. A Leg is either a **StayLeg** (you're somewhere) or a **TravelLeg** (you're moving between somewheres). A trip's date range is derived from its legs.

```
Trip
├── Collaborators (guest list; one Owner + Editors/Viewers)
└── Legs (ordered — typically alternating stay / travel / stay / travel / stay)
    │
    ├── StayLeg                        TravelLeg
    │   ├── anchor                     ├── segments (flights, trains, drives)
    │   ├── Places                     ├── Places        ──┐
    │   ├── Events                     ├── Events         │ all Legs share these
    │   └── Notes                      └── Notes          ──┘
```

Two views render from this same data:
- **Planning doc view** — renders each leg as a section; stay legs render their Places grouped by kind, travel legs render their segments prominently.
- **Day-by-day schedule view** — renders Events grouped by date across all legs.

---

## 2. Core entities

### 2.1 Trip

```ts
type Trip = {
  id: TripId;
  title: string;
  description?: string;
  coverImageUrl?: string;

  ownerId: UserId;
  collaborators: Collaborator[];   // the "guest list"

  legs: Leg[];                     // ordered; may have gaps between them

  createdAt: Timestamp;
  updatedAt: Timestamp;
};

type Collaborator = {
  userId: UserId;
  role: "owner" | "editor" | "viewer";
  invitedAt: Timestamp;
};
```

**Derived fields** (computed, not stored):
- `startDate` = min of `legs[*].startDate`
- `endDate`   = max of `legs[*].endDate`

**Notes**
- Exactly one collaborator has `role: "owner"`. `ownerId` is duplicated for fast lookup; consistency enforced at the app layer.
- No trip-level notes in v1. Put overall intro / packing info in the first leg, or we add it back later.
- A Trip with zero legs is valid (just-created placeholder).

### 2.2 Leg (discriminated union)

Every Leg shares a common base. A `kind` discriminator splits into `StayLeg` and `TravelLeg`.

```ts
type Leg = StayLeg | TravelLeg;

type LegBase = {
  id: LegId;
  tripId: TripId;

  title: string;                   // "Kyoto", "Fly SFO → HND"
  order: number;                   // position within trip (0-indexed)

  startDate: LocalDate;            // inclusive, authoritative
  endDate: LocalDate;              // inclusive, authoritative

  places: Place[];                 // unordered; see §2.5
  events: Event[];                 // scheduled items; see §2.6
  notes: NoteBlock[];              // free-form blocks; see §2.7

  createdAt: Timestamp;
  updatedAt: Timestamp;
};
```

Why Places/Events/Notes on both kinds: a road-trip travel leg still wants places ("stop at Harris Ranch"), events ("gas up at 10am"), and notes (playlist, driving shifts). Stay legs are the common case; travel legs usually have fewer.

### 2.3 StayLeg

A leg where the group is based somewhere for a span of time.

```ts
type StayLeg = LegBase & {
  kind: "stay";

  // Anchor — used for map centering and default Places search.
  anchor?: GeoPoint;
  anchorLabel?: string;            // "Kyoto, Japan"
};
```

### 2.4 TravelLeg

A leg that describes getting from one place to another. The defining content is its `segments`.

```ts
type TravelLeg = LegBase & {
  kind: "travel";

  segments: TravelSegment[];       // ordered; one leg may have multiple hops
};

type TravelSegment = {
  id: TravelSegmentId;
  legId: LegId;
  order: number;

  mode: "flight" | "train" | "bus" | "car" | "ferry" | "walk" | "other";

  fromLabel?: string;              // "SFO", "San Francisco"
  toLabel?: string;                // "HND", "Tokyo Haneda"
  fromLocation?: GeoPoint;
  toLocation?: GeoPoint;

  departure?: LocalDateTime;
  arrival?: LocalDateTime;

  carrier?: string;                // "ANA", "Amtrak"
  identifier?: string;             // flight number, train number
  confirmationNumber?: string;

  notes?: string;                  // short one-liner; long-form in a NoteBlock
};
```

**Notes**
- `TravelLeg.startDate/endDate` are authoritative for calendar bucketing. Individual `segment.departure/arrival` give precise times and are validated against the leg's range.
- A TravelLeg can span multiple days (long drives, cruises, transatlantic flights crossing midnight) — that's why it has a date range instead of a single date.
- The first leg of a trip is often a TravelLeg (getting to the first destination). The last leg is often a TravelLeg (getting home). Both are just TravelLegs — no special casing.

**Open**
- **Per-traveler variation.** Different companions may take different flights. v1 assumes the whole group shares a segment. Future: `TravelSegment.travelerIds?: UserId[]`.

### 2.5 Place

A Place is any location that matters to the trip. Kind-discriminated because stays-as-accommodation carry extra fields.

> Naming note: `kind: "stay"` on Place refers to lodging (hotel/Airbnb); `kind: "stay"` on Leg refers to "we're based here." They're in different namespaces; if the dual use ever confuses, we rename one.

```ts
type Place =
  | LodgingPlace
  | FoodPlace
  | ActivityPlace
  | GenericPlace;

type PlaceBase = {
  id: PlaceId;
  legId: LegId;

  title: string;

  // Cached from Google Places so we don't refetch.
  googlePlaceId?: string;
  location?: GeoPoint;
  address?: string;
  photoUrl?: string;

  url?: string;                    // website / reservation link
  notes?: string;                  // one-liner; long-form in a NoteBlock
  priceRange?: "$" | "$$" | "$$$" | "$$$$";

  status: "idea" | "confirmed";

  createdAt: Timestamp;
  updatedAt: Timestamp;
};

type LodgingPlace = PlaceBase & {
  kind: "lodging";
  lodgingType?: "hotel" | "airbnb" | "hostel" | "home_rental" | "other";
  checkIn?: LocalDateTime;
  checkOut?: LocalDateTime;
  confirmationNumber?: string;
  pricePerNight?: Money;
};

type FoodPlace = PlaceBase & {
  kind: "food";
  cuisine?: string;
  reservationTime?: LocalDateTime;
};

type ActivityPlace = PlaceBase & {
  kind: "activity";
  durationMinutes?: number;
};

type GenericPlace = PlaceBase & {
  kind: "generic";
};
```

(Renamed `StayPlace` → `LodgingPlace` in this draft to avoid collision with `StayLeg`. Open to other names.)

**Notes**
- Places are unordered. The planning doc view groups by `kind` into sections; sort-within-section is a view concern.
- A Place can exist without any Event (dreaming phase). An Event can exist without a Place (unplanned block).

### 2.6 Event (scheduled item)

```ts
type Event = {
  id: EventId;
  legId: LegId;

  date: LocalDate;                 // which day it sits on
  allDay: boolean;                 // true → renders at the top of the day
  startTime?: LocalTime;           // required if !allDay
  endTime?: LocalTime;             // optional even when timed
  order: number;                   // within-day ordering (all-day and timed ordered separately)

  title: string;
  placeId?: PlaceId;               // optional link to a Place in the same leg
  notes?: string;

  createdAt: Timestamp;
  updatedAt: Timestamp;
};
```

**Rules**
- `date` must fall inside its leg's date range.
- Multi-day lodging is modeled on `LodgingPlace.checkIn/checkOut`, not as events. Schedule view can render a lodging ribbon on the fly.

### 2.7 NoteBlock

Free-form rich content, attached to a leg and ordered within it.

```ts
type NoteBlock = {
  id: NoteId;
  legId: LegId;
  order: number;

  content: RichText;               // editor schema TBD (ProseMirror / Lexical / Tiptap JSON)

  createdAt: Timestamp;
  updatedAt: Timestamp;
};
```

**Open**
- NoteBlocks attached to a specific day (inline in schedule view) — likely yes eventually. Extend to `parent: { kind: "leg"; legId } | { kind: "day"; legId; date }` when needed.

---

## 3. Shared scalar types

```ts
type UserId           = string;
type TripId           = string;
type LegId            = string;
type PlaceId          = string;
type EventId          = string;
type NoteId           = string;
type TravelSegmentId  = string;

type LocalDate     = string;       // "YYYY-MM-DD"
type LocalTime     = string;       // "HH:mm"
type LocalDateTime = string;       // "YYYY-MM-DDTHH:mm"
type Timestamp     = string;       // ISO 8601 UTC

type GeoPoint = { lat: number; lng: number };

type Money = {
  amountMinor: number;             // smallest unit (cents, yen, etc.)
  currency: string;                // ISO 4217
};

type RichText = unknown;           // editor-specific JSON, pinned later
```

---

## 4. Open modeling questions

1. **Days as entities.** Currently derived from leg date ranges; events reference dates directly. Alternative: Day as a real entity. Lean: derived for now.
2. **Lodging → schedule events.** Does a LodgingPlace auto-produce all-day events, or does the view compute ribbons? Lean: compute on the fly.
3. **Cross-leg places.** Can a place belong to multiple legs? Lean: no — duplicate. Simpler model.
4. **Leg overlaps.** Stay legs overlapping each other is almost always user error. But travel legs naturally share boundary dates with stay legs (check out May 5, train May 5, check in May 5). Lean: allow, have validator flag *stay-on-stay* overlap specifically.
5. **Per-traveler travel variation.** Different flights for different companions. Post-v1.
6. **Reactions / comments** on places or events. Out of scope v1.
7. **Version history / edit attribution** for multi-user editing. Not v1.
8. **NoteBlocks attached to a day.** Likely yes eventually (§2.7).
9. **Place naming collision.** `LodgingPlace` vs. `StayLeg` — acceptable, or rename one?

---

## 5. Validators (sketch, not v1)

A later validator pass could flag:

- Two StayLegs with overlapping date ranges.
- A StayLeg gap longer than N days (disconnected sub-trips — maybe fine, maybe a missing travel leg).
- A TravelLeg whose segments' departure/arrival times fall outside the leg's date range.
- A TravelLeg whose arrival location doesn't match the next StayLeg's anchor.
- Events whose `date` falls outside their leg's range.
- LodgingPlace `checkIn`/`checkOut` inconsistent with the leg's date range.
- Places with neither location data nor a Google Place ID (pure text) — warning only.

---

## 6. Example: 3-leg Japan trip (as modeled)

```
Trip "Japan 2026"
  Collaborators: [Priya (owner), Sam, Jordan]
  Legs:
  ├── Leg 0 (travel): "Fly SFO → HND"   May 1 – May 2
  │   └── segments: [ANA 104, SFO → HND, dep May 1 01:00, arr May 2 04:30]
  ├── Leg 1 (stay):   "Tokyo"            May 2 – May 5
  │   ├── anchor: Tokyo
  │   ├── places: [Park Hyatt Shinjuku (lodging), Ichiran (food), teamLab (activity)]
  │   └── events: [May 2 all-day "Check in", May 2 15:00 "teamLab", May 3 19:30 "Ichiran"]
  ├── Leg 2 (travel): "Shinkansen Tokyo → Kyoto"  May 5
  │   └── segments: [train, dep May 5 10:00, arr May 5 12:15]
  ├── Leg 3 (stay):   "Kyoto"            May 5 – May 10
  │   └── ...
  ├── Leg 4 (travel): "Local train Kyoto → Osaka"  May 10
  │   └── segments: [...]
  ├── Leg 5 (stay):   "Osaka"            May 10 – May 14
  │   └── ...
  └── Leg 6 (travel): "Fly HND → SFO"    May 14 – May 14
      └── segments: [ANA 107, HND → SFO]
```

Return home is just a normal TravelLeg at the end — no special casing.

---

## 7. What's next

1. Resolve remaining open questions in §4.
2. ~~Pick a storage approach~~ — decided: Firestore (see PRD §7). Next: map these types to Firestore collections / subcollections (see PRD §7 "Implications to work out").
3. Define the editor/rich-text schema for `NoteBlock.content`.
4. Stub the type definitions in code so we can start building against them.
