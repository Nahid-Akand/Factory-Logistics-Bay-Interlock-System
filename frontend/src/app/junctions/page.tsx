
import DashboardLayout from "@/components/layout/DashboardLayout";
import LiveJunctions from "@/components/dashboard/LiveJunctions";

export default function JunctionsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Junction Management
          </h1>
          <p className="mt-2 text-slate-500">
            Live status and signal monitoring for all registered junctions.
          </p>
        </div>

        <LiveJunctions />
      </div>
    </DashboardLayout>
  );
}
