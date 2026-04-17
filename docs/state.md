# Execution State

> **Live tracker for the AI assistant.** Read at the start of each session to figure out where to pick up. Update at the end of each session with what moved, what's next, and any new open questions.
>
> This doc is authoritative for "where we are right now." The roadmap ([roadmap.md](roadmap.md)) is authoritative for "where we're going."

**Last updated:** 2026-04-16

---

## At a glance

- **Current phase:** Phase 0 → Phase 1 handoff
- **Current focus:** Transitioning to Phase 1 (Firestore + Auth foundation)
- **Overall status:** On plan

---

## Phase progress

| Phase | Status | Notes |
|---|---|---|
| Phase 0 — Foundation | **Done** | Scaffold builds, types stubbed, docs live |
| Phase 1 — Firestore + Auth | Not started | Next up |
| Phase 2 — Trip CRUD | Not started | |
| Phase 3 — Legs | Not started | |
| Phase 4 — Places & Events | Not started | |
| Phase 5 — Map & Google Places | Not started | |
| Phase 6 — NoteBlocks (rich text) | Not started | |
| Phase 7 — Collaboration | Not started | |
| Phase 8 — MVP polish | Not started | |

---

## Recently completed

Newest first.

- **2026-04-16** — Vite + React + TS scaffold, Firebase installed, type stubs for Trip / Leg / Place / TripEvent / NoteBlock / TravelSegment. `npm run build` and typecheck both green. Dev server verified rendering the sample trip.
- **2026-04-16** — Roadmap ([roadmap.md](roadmap.md)) and this execution-state doc created.
- **2026-04-16** — Tech stack committed: React + TypeScript + Vite + Firebase (Firestore + Auth). Recorded in [PRD.md §7](PRD.md).
- **2026-04-16** — Data model v0.3 ([data_model.md](data_model.md)): `Leg` became a discriminated union (`StayLeg` | `TravelLeg`); TravelSegments moved onto TravelLeg; "getting home" resolved as a trailing TravelLeg; Places are unordered.
- **2026-04-16** — PRD drafted and confirmed: small-friend-group planner, web first, collaborative with one owner, multi-leg trips required, Google Places for maps.

---

## Next up

Phase 1, in order:

1. Write `docs/firestore_schema.md` — pin down top-level collections vs. subcollections, indexes, naming.
2. Create the Firebase project console-side (user action needed — see "Blocked on user" below).
3. Add Firebase config via `.env.local` (gitignored).
4. Scaffold `src/firebase.ts` (app init, Firestore + Auth client).
5. Implement typed Firestore `FirestoreDataConverter<T>` for each entity.
6. Wire Google SSO sign-in / sign-out UI.
7. Draft initial `firestore.rules`.

---

## Blocked on user

- **Firebase project creation.** Need the user to create the project in the Firebase console (or confirm one exists) and share the web-app config snippet (`apiKey`, `authDomain`, `projectId`, `appId`). The assistant can't create Firebase projects.
- **LodgingPlace rename** — open call from [data_model.md §4 #9](data_model.md): is `LodgingPlace` fine or prefer `Accommodation` / back to `StayPlace`?

---

## Active open questions (from data_model.md §4)

Not blocking Phase 1, but should be resolved before Phase 4 or earlier if noted:

1. Days as entities (derived vs. stored). _Lean: derived._
2. Lodging → schedule events (auto-generate vs. compute ribbons). _Lean: compute on the fly._ Revisit in Phase 4.
3. Cross-leg places. _Lean: no — duplicate._
4. Leg overlaps (stay-on-stay vs. stay-with-travel boundaries). _Lean: flag stay-on-stay only._ Revisit in Phase 8 validator work.
5. Per-traveler travel variation. Deferred post-v1.
6. NoteBlocks attached to a specific day. Revisit in Phase 6.

---

## Decisions since last plan revision

None since the initial plan.

---

## How to update this doc

At the end of a session:

1. Update **"Last updated"** at the top.
2. Move completed items from "Next up" to "Recently completed" (prepend — newest first).
3. Update **"Current phase"** and the phase-progress table.
4. Add to **"Blocked on user"** if you hit something requiring user action.
5. Add new questions to **"Active open questions"** with a phase when they need resolving.
6. If the plan shifted, note it under **"Decisions since last plan revision"** and cross-reference the roadmap.
