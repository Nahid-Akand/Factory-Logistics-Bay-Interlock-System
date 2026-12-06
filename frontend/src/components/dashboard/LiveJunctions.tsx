
"use client";

import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";

type Junction = {
  id: string;
  name: string;
  location: string;
  mode: string;
  isActive: boolean;
};

type LiveData = {
  tracking?: {
    desired: Record<string, string>;
    actual: Record<string, string>;
    synchronized: boolean;
  };
  queue?: {
    count?: number;
    data?: Array<{ direction?: string }>;
  };
};

export default function LiveJunctions() {
  const [junctions, setJunctions] = useState<Junction[]>([]);
  const [liveData, setLiveData] = useState<Record<string, LiveData>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadData() {
    try {
      const response = await fetch(`${API}/api/junctions`, {
        cache: "no-store",
      });

      if (!response.ok) throw new Error("Cannot connect to backend.");

      const result = await response.json();
      const items: Junction[] = result.data || [];

      setJunctions(items);

      const entries = await Promise.all(
        items.map(async (junction) => {
          const [trackingResponse, queueResponse] = await Promise.all([
            fetch(
              `${API}/api/controller/junctions/${junction.id}/tracking`,
              { cache: "no-store" }
            ),
            fetch(`${API}/api/telemetry/queue/${junction.id}`, {
              cache: "no-store",
            }),
          ]);

          const tracking = trackingResponse.ok
            ? await trackingResponse.json()
            : null;

          const queue = queueResponse.ok
            ? await queueResponse.json()
            : null;

          return [
            junction.id,
            {
              tracking: tracking?.data,
              queue,
            },
          ] as const;
        })
      );

      setLiveData(Object.fromEntries(entries));
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load factory data."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 5000);
    return () => clearInterval(timer);
  }, []);

  if (loading) {
    return <p className="text-slate-500">Loading factory data...</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Live monitoring · Refreshes every 5 seconds
        </p>
        <button
          onClick={loadData}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Refresh
        </button>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {junctions.length === 0 && !error && (
        <p className="rounded-lg border bg-white p-6 text-slate-500">
          No junctions registered yet.
        </p>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {junctions.map((junction) => {
          const live = liveData[junction.id];
          const tracking = live?.tracking;
          const queue = live?.queue;
          const queueCount =
            queue?.count ?? queue?.data?.length ?? 0;

          return (
            <div
              key={junction.id}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">
                    {junction.name}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {junction.location}
                  </p>
                </div>

                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  junction.mode === "DEGRADED" || junction.mode === "FAIL_SAFE"
                    ? "bg-red-100 text-red-700"
                    : junction.mode === "MANUAL"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}>
                  {junction.mode}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">Vehicle queue</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {queueCount}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">Signal sync</p>
                  <p className={`mt-1 text-lg font-bold ${
                    tracking?.synchronized
                      ? "text-emerald-600"
                      : "text-red-600"
                  }`}>
                    {tracking
                      ? tracking.synchronized
                        ? "Synchronized"
                        : "Mismatch"
                      : "Unavailable"}
                  </p>
                </div>
              </div>

              {tracking && (
                <div className="mt-5">
                  <h3 className="mb-3 font-semibold text-slate-800">
                    Desired / Actual Signals
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {(["north", "south", "east", "west"] as const).map(
                      (direction) => (
                        <div
                          key={direction}
                          className="rounded-lg border border-slate-200 p-3"
                        >
                          <p className="text-xs font-medium uppercase text-slate-500">
                            {direction}
                          </p>
                          <p className="mt-2 text-sm">
                            Desired:{" "}
                            <strong>{tracking.desired?.[direction] ?? "—"}</strong>
                          </p>
                          <p className="text-sm">
                            Actual:{" "}
                            <strong>{tracking.actual?.[direction] ?? "—"}</strong>
                          </p>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
