
import DashboardLayout from "@/components/layout/DashboardLayout";
import LiveJunctions from "@/components/dashboard/LiveJunctions";

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Factory Dashboard
          </h1>
          <p className="mt-2 text-slate-500">
            Live factory traffic and junction monitoring.
          </p>
        </div>

        <LiveJunctions />
      </div>
    </DashboardLayout>
  );
}
