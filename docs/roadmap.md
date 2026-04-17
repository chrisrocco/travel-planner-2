# Roadmap

**Status:** Draft v0.1
**Last updated:** 2026-04-16

The phased plan from the current scaffold to MVP launch. Phases are ordered by dependency, not by duration. Scope inside a phase can flex; phase order should not without a deliberate decision.

> **Live execution state lives in [state.md](state.md).** This doc describes the plan; `state.md` tracks where we actually are.

---

## Phase 0 — Foundation

**Goal:** Product direction locked and a typed, buildable scaffold in place.

**Deliverables**
- PRD
- Data model (types + ER sketch)
- Vite + React + TS + Firebase tech stack committed
- Project scaffold builds and runs
- TypeScript stubs for all model entities
- Roadmap + execution-state docs

**Acceptance**
- `npm run build` green; `npm run dev` renders a typed sample.
- [docs/PRD.md](PRD.md), [docs/data_model.md](data_model.md), [docs/roadmap.md](roadmap.md), [docs/state.md](state.md) exist and are current.

---

## Phase 1 — Firestore + Auth foundation

**Goal:** Real backend wired. A user can sign in and the app can read/write trips.

**Deliverables**
- `docs/firestore_schema.md` — pinned collection/subcollection shape, indexes, and field naming.
- Firebase project created (console-side); `.env.local` with config.
- Firebase SDK init module (`src/firebase.ts`).
- Typed Firestore converters for each entity (Trip, Leg, Place, TripEvent, NoteBlock, TravelSegment).
- Firebase Auth with Google SSO.
- Sign-in / sign-out UI shell.
- Initial `firestore.rules` (even if permissive for dev).

**Acceptance**
- A signed-in user can create a Trip document from the console/dev UI and read it back via a live listener.
- Typecheck + build green.

**Dependencies:** Phase 0.

---

## Phase 2 — Trip CRUD

**Goal:** A user can create, list, open, rename, and delete their own trips.

**Deliverables**
- Trip list screen (owned + trips you're a collaborator on).
- Create-trip flow.
- Trip detail shell (empty state for content).
- Rename / delete trip.
- Basic route structure (`/`, `/trips/:id`).

**Acceptance**
- End-to-end: sign in → create trip → see in list → open → rename → delete.

**Dependencies:** Phase 1.

---

## Phase 3 — Legs

**Goal:** A user can structure a trip into ordered legs (stay + travel).

**Deliverables**
- Add / edit / delete legs (both `StayLeg` and `TravelLeg`).
- Leg reorder (drag or move up/down).
- Leg date-range editor.
- TravelLeg segment editor (add flights/trains/drives).
- StayLeg anchor selector (free-text; Places integration in Phase 5).

**Acceptance**
- A trip like the [data_model.md §6](data_model.md) Japan example can be built entirely in the UI.

**Dependencies:** Phase 2.

---

## Phase 4 — Places & Events

**Goal:** Users can capture ideas (Places) and schedule them (Events).

**Deliverables**
- Add / edit / delete Places per leg, with kind (lodging / food / activity / generic).
- Places grouped by kind in the planning-doc view.
- Add / edit / delete Events on specific days within a leg.
- Optional Place reference from an Event.
- Day-by-day schedule view rendering all events across legs.

**Acceptance**
- The full Japan example renders in both planning-doc view and schedule view.

**Dependencies:** Phase 3.

---

## Phase 5 — Map & Google Places

**Goal:** Location is first-class; users can search and visualize.

**Deliverables**
- Google Places autocomplete for Place creation.
- Cached Google Places fields on Place records (id, name, lat/lng, address, photo).
- Map view showing all Places for the current leg / trip.
- Map centering on StayLeg anchor.

**Acceptance**
- Adding a restaurant via autocomplete stores cached fields; map shows it.

**Dependencies:** Phase 4 (Place CRUD must exist first).

---

## Phase 6 — NoteBlocks (rich text)

**Goal:** Free-form note blocks for the planning-doc view.

**Deliverables**
- Rich-text editor picked (ProseMirror / Lexical / Tiptap) — decision recorded in `docs/decisions/`.
- NoteBlock create / edit / delete within a leg.
- Note blocks ordered alongside structured leg content in the planning-doc view.
- Image support in note blocks (Firebase Storage).

**Acceptance**
- A leg can intersperse note blocks between its structured sections in the doc view.

**Dependencies:** Phase 3 (legs exist).

---

## Phase 7 — Collaboration

**Goal:** Multiple users can edit the same trip, with roles.

**Deliverables**
- Invite flow (email or shareable link).
- Role management (owner / editor / viewer).
- Firestore security rules enforcing roles.
- Real-time sync validated under concurrent edits.
- Presence indicators (who's viewing now) — stretch.

**Acceptance**
- Two browsers signed in as different users editing the same trip see each other's changes within a second or two.
- A viewer cannot write.

**Dependencies:** Phase 2 (trips exist).

---

## Phase 8 — MVP polish

**Goal:** Ship-ready v1.

**Deliverables**
- Mobile-web layout (desktop-first still, but usable on phones).
- Empty states, loading states, error boundaries.
- Validator (per [data_model.md §5](data_model.md)) wired into the UI as warnings.
- Performance pass on trip-detail screen.
- Accessibility pass (keyboard nav, focus rings, contrast).
- Deployment to Firebase Hosting.

**Acceptance**
- A new user can sign in, create a full multi-leg trip on mobile web, invite a companion, and see their edits — without console errors.

**Dependencies:** Phase 7.

---

## Explicitly post-MVP (on the radar, not scheduled)

From [PRD.md §6](PRD.md): weather forecasts, pack list generator, budget / expenses, flight tracking, email-confirmation import, document storage, notifications, offline, native mobile.

Also deferred (from [data_model.md §4](data_model.md)): per-traveler travel variation, comments / reactions, version history, Day-as-entity promotion.
