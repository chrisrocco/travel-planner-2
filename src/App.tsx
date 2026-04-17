import type { Trip } from "./types";

/**
 * Placeholder app. Renders a hard-coded sample trip just to exercise the
 * type definitions end-to-end. Replace with real views once Firebase is wired.
 */
const sampleTrip: Trip = {
  id: "trip_sample" as Trip["id"],
  title: "Japan 2026",
  description: "3-leg sampler: Tokyo → Kyoto → Osaka",
  ownerId: "user_priya" as Trip["ownerId"],
  collaborators: [
    {
      userId: "user_priya" as Trip["collaborators"][number]["userId"],
      role: "owner",
      invitedAt: "2026-01-01T00:00:00Z",
    },
  ],
  legs: [
    {
      id: "leg_0" as Trip["legs"][number]["id"],
      tripId: "trip_sample" as Trip["id"],
      kind: "travel",
      title: "Fly SFO → HND",
      order: 0,
      startDate: "2026-05-01",
      endDate: "2026-05-02",
      segments: [],
      places: [],
      events: [],
      notes: [],
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-01T00:00:00Z",
    },
    {
      id: "leg_1" as Trip["legs"][number]["id"],
      tripId: "trip_sample" as Trip["id"],
      kind: "stay",
      title: "Tokyo",
      order: 1,
      startDate: "2026-05-02",
      endDate: "2026-05-05",
      anchorLabel: "Tokyo, Japan",
      places: [],
      events: [],
      notes: [],
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-01T00:00:00Z",
    },
  ],
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
};

export function App() {
  return (
    <main style={{ maxWidth: 720, margin: "2rem auto", padding: "0 1rem" }}>
      <h1>Travel Planner</h1>
      <p>
        Scaffold is up. Types are wired. Sample trip below is rendered from
        the <code>Trip</code> type.
      </p>

      <h2>{sampleTrip.title}</h2>
      {sampleTrip.description && <p>{sampleTrip.description}</p>}

      <h3>Legs</h3>
      <ol>
        {sampleTrip.legs.map((leg) => (
          <li key={leg.id}>
            <strong>[{leg.kind}]</strong> {leg.title}{" "}
            <em>
              ({leg.startDate} → {leg.endDate})
            </em>
          </li>
        ))}
      </ol>
    </main>
  );
}
