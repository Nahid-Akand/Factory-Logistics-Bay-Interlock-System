
import SignalLight from "./SignalLight";

export default function JunctionView() {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">
          Junction A
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Live traffic signal monitoring
        </p>
      </div>

      <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
        <SignalLight direction="North" color="green" />
        <SignalLight direction="South" color="green" />
        <SignalLight direction="East" color="red" />
        <SignalLight direction="West" color="red" />
      </div>
    </section>
  );
}

