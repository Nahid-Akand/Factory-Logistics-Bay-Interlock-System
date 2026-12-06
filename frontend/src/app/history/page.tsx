
"use client";

import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";

type HistoryData = {
  events: Array<{
    id: string;
    eventId: string;
    eventType: string;
    direction: string;
    timestamp: string;
    vehicle: { vehicleCode: string; type: string };
    junction: { name: string };
  }>;
  signals: Array<{
    id: string;
    direction: string;
    desiredColor: string;
    actualColor: string;
    reason: string | null;
    createdAt: string;
    junction: { name: string };
  }>;
};

export default function HistoryPage() {
  const [data, setData] = useState<HistoryData>({
    events: [],
    signals: [],
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadHistory() {
    try {
      const response = await fetch(`${API}/api/history?limit=100`, {
        cache: "no-store",
      });

      if (!response.ok) throw new Error("Unable to load history.");

      const result = await response.json();
      setData(result.data);
      setError("");
    } catch {
      setError("Could not connect to the history API.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Event History
            </h1>
            <p className="mt-2 text-slate-500">
              Review vehicle events and signal changes.
            </p>
          </div>

          <button
            onClick={loadHistory}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Refresh
          </button>
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 p-4 text-red-700">{error}</p>
        )}

        <section className="rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold">Vehicle Events</h2>

          {loading ? (
            <p>Loading events...</p>
          ) : data.events.length === 0 ? (
            <p className="text-slate-500">No vehicle events recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="p-3">Event</th>
                    <th className="p-3">Vehicle</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Direction</th>
                    <th className="p-3">Junction</th>
                    <th className="p-3">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {data.events.map((event) => (
                    <tr key={event.id} className="border-t">
                      <td className="p-3">{event.eventType}</td>
                      <td className="p-3">{event.vehicle.vehicleCode}</td>
                      <td className="p-3">{event.vehicle.type}</td>
                      <td className="p-3">{event.direction}</td>
                      <td className="p-3">{event.junction.name}</td>
                      <td className="p-3">
                        {new Date(event.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold">Signal Changes</h2>

          {loading ? (
            <p>Loading signal history...</p>
          ) : data.signals.length === 0 ? (
            <p className="text-slate-500">No signal history recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="p-3">Junction</th>
                    <th className="p-3">Direction</th>
                    <th className="p-3">Desired</th>
                    <th className="p-3">Actual</th>
                    <th className="p-3">Reason</th>
                    <th className="p-3">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {data.signals.map((signal) => (
                    <tr key={signal.id} className="border-t">
                      <td className="p-3">{signal.junction.name}</td>
                      <td className="p-3">{signal.direction}</td>
                      <td className="p-3">{signal.desiredColor}</td>
                      <td className="p-3">{signal.actualColor}</td>
                      <td className="p-3">{signal.reason || "—"}</td>
                      <td className="p-3">
                        {new Date(signal.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
