
interface SignalLightProps {
  direction: string;
  color: "red" | "yellow" | "green";
}

export default function SignalLight({
  direction,
  color,
}: SignalLightProps) {
  const colors = {
    red: "bg-red-500",
    yellow: "bg-yellow-400",
    green: "bg-green-500",
  };

  return (
    <div className="flex flex-col items-center rounded-lg bg-slate-50 p-4">
      <h3 className="mb-3 font-semibold text-slate-700">
        {direction}
      </h3>

      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-900 p-2">
        <div className={`h-10 w-10 rounded-full ${colors[color]}`} />
      </div>

      <p className="mt-2 text-sm font-medium uppercase text-slate-600">
        {color}
      </p>
    </div>
  );
}
