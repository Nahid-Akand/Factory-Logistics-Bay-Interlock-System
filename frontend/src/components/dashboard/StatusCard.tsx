
interface StatusCardProps {
  title?: string;
  value?: string | number;
  description?: string;
}

export default function StatusCard({
  title = "System Status",
  value = "Operational",
  description = "Factory junction monitoring system",
}: StatusCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{title}</p>

      <h2 className="mt-2 text-2xl font-bold text-emerald-600">
        {value}
      </h2>

      <p className="mt-2 text-sm text-slate-400">{description}</p>
    </div>
  );
}
