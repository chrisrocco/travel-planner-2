# Travel Planner — Product Requirements Document

**Status:** Draft
**Last updated:** 2026-04-16
**Owner:** _TBD_

---

## 1. Overview

A collaborative trip-planning app for small groups of friends. At its core, each trip is a structured document — like Notion or Google Docs, but shaped by a trip-specific schema. That structure unlocks rich features: weather forecasts for each destination and date, auto-generated pack lists, budget rollups, flight tracking, and map views — without making the user fill out rigid forms.

## 2. Problem Statement

Planning a trip has two modes:

- **Dreaming** — picking a destination, swapping ideas, getting excited. This part is already fun.
- **Logistics** — coordinating dates, reservations, transit between legs, who's paying for what, what to pack. This part is painful, especially across a group.

Existing tools force a choice: free-form docs (Notion, Google Docs) are flexible but do nothing smart; structured planners (TripIt, Wanderlog) handle logistics but feel like data-entry forms and kill the dreaming phase.

This app keeps the document-like feel of the dreaming phase and layers structured features on top as the trip firms up.

### Competitive positioning
- **vs. Google Docs / Notion:** same flexibility, plus structure-aware features (weather, maps, budgeting).
- **vs. TripIt / Wanderlog:** same logistics power, but trip-first document UX instead of form-first.

## 3. Goals & Non-Goals

### Goals
- Make collaborative trip planning for small friend groups feel as natural as a shared doc.
- Support complex, multi-leg / expedition-style trips as first-class citizens.
- Deliver logistics value (weather, maps, pack lists, budget) without imposing form-heavy UX.

### Non-Goals (v1)
- Native mobile apps (mobile web only until post-v1).
- Booking flights, hotels, or activities (we track, we don't transact).
- AI-generated itineraries from scratch. Smart features augment the user's plan, they don't replace it.
- Social / discovery features (following other travelers, public trip feed).

## 4. Target Users & Personas

### Primary: "The Planner" (Priya)
The one friend in every group who ends up running the spreadsheet. Technically comfortable, detail-oriented, wants one place to keep everything organized so the rest of the group can follow along.

### Secondary: "The Companion" (Sam)
Along for the trip. Wants to see the plan, add ideas, and not get roped into the spreadsheet. Reads more than writes.

_Future personas (post-v1): solo travelers, family trip organizers, business travelers._

## 5. User Stories

- As a Planner, I can create a trip with multiple destinations (legs) and a date range, so I can represent an expedition-style trip.
- As a Planner, I can add places to stay, eat, and things to do under each leg, so ideas are captured where they belong.
- As a Planner, I can view my trip as a day-by-day schedule _and_ as a free-form planning doc, so I can toggle between detail and big-picture.
- As a Planner, I can see all my places on a map, so I can reason about geography and travel time.
- As a Planner, I can search for places via Google Places and add them to my trip, so I don't retype addresses.
- As a Companion, I can view and edit a trip I've been invited to, so I can contribute without owning it.

## 6. Core Features

### v1 MUST-haves
- **Trip model:** multi-leg / multi-destination, date range, collaborators.
- **Places within a leg:** stays, eats, activities — each with location data.
- **Day-by-day schedule view.**
- **Planning doc view** (free-form, document-like).
- **Map view** integrated with Google Places API.
- **Collaboration:** one owner + invited collaborators.

### Post-v1 (on the roadmap, not in MVP)
- Weather forecasts per leg/day.
- Pack list generator.
- Budget & expense tracking.
- Flight / transportation tracking with confirmations.
- Email-confirmation import.
- Document storage (tickets, passports).
- Notifications & reminders.
- Offline access.
- Native mobile apps.

## 7. Platform & Technical Direction

- **v1:** Web app, desktop-first, usable on mobile web.
- **Later:** Native mobile (iOS/Android) — not v1.
- **Accounts:** Yes, multi-user with collaborative trips.
- **Key 3rd-party integration at launch:** Google Places API (for location search + map).

### Tech stack (committed 2026-04-16)

| Layer | Choice | Notes |
|---|---|---|
| Frontend framework | React | |
| Language | TypeScript | |
| Build / dev server | Vite | |
| Backend / storage | Firebase (Firestore) | Document DB; real-time listeners give collaboration for free |
| Auth | Firebase Auth | |
| Hosting | Firebase Hosting (presumed) | Confirm later |

### Implications to work out

- **Firestore document shape.** Data model (§2 in `data_model.md`) is storage-agnostic. We need to decide which collections are top-level vs. subcollections vs. embedded:
  - Likely top-level: `trips`, `users`.
  - Likely subcollections under a trip: `legs`, `places`, `events`, `notes`, `travelSegments` — keeps writes from contending on a single trip document.
  - Legs' `order` becomes a stored field rather than array index.
- **Security rules.** Read/write gated by `collaborators[*].userId` on the parent trip.
- **Offline / optimistic updates.** Firestore's SDK handles both; we should lean on it rather than building our own cache.

## 8. Success Metrics

_TBD — revisit after MVP scope lock._ Candidate metrics: trips created, % of trips with ≥2 collaborators, % of trips that reach the "day-by-day schedule" stage (signal that the structured features are getting used).

## 9. Risks & Open Questions

- **Google Places API cost / quota** — needs sizing once we know expected usage.
- **Document-like UX with structured features** is the defining design bet; hard to prototype on paper.
- **Multi-leg modeling** — nailing the trip data model is foundational. See `docs/data_model.md` (next).

## 10. Milestones

- **M0 — PRD approval:** in progress
- **M1 — Trip data model:** in progress (see `docs/data_model.md`)
- **M2 — Technical design:** TBD
- **M3 — MVP:** TBD
- **M4 — Launch:** TBD

---

## Appendix: Decisions Log

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-04-16 | Primary user is small groups of friends | Focus a v1 persona; other personas come later |
| 2026-04-16 | Web first, mobile web second, native mobile later | Smallest surface that delivers the core collaborative experience |
| 2026-04-16 | Owner + collaborators model (not fully flat co-editing) | Reflects real group dynamics — one Planner leads |
| 2026-04-16 | Google Places API is the map/location backbone for v1 | Single well-known integration avoids scope creep |
| 2026-04-16 | Multi-leg / expedition trips are a v1 requirement | Core differentiator vs. simpler single-destination planners |
| 2026-04-16 | No booking / transactions in v1 | We track, we don't transact |
| 2026-04-16 | Stack: React + TypeScript + Vite + Firebase (Firestore + Auth) | Single-vendor backend with real-time sync; fast DX on the frontend |
