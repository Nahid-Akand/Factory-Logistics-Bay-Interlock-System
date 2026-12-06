
const queues = [
  { name: "North", count: 4 },
  { name: "South", count: 2 },
  { name: "East", count: 3 },
  { name: "West", count: 1 },
];

export default function QueueCard() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">
        Vehicle Queues
      </h2>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {queues.map((queue) => (
          <div key={queue.name} className="rounded-lg bg-slate-50 p-3">
            <p className="text-sm text-slate-500">{queue.name}</p>
            <p className="mt-1 text-2xl font-bold text-slate-800">
              {queue.count}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
