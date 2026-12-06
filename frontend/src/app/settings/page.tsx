
export default function SettingsPage() {
  return (
    <main className="min-h-screen bg-slate-100 p-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-bold text-slate-900">
          System Settings
        </h1>

        <p className="mt-2 text-slate-500">
          Configure factory junction system settings.
        </p>

        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">
            General Settings
          </h2>

          <p className="mt-2 text-slate-500">
            System configuration options will appear here.
          </p>

          <div className="mt-5">
            <p className="font-medium text-slate-700">
              System Name
            </p>
            <input
              type="text"
              defaultValue="Factory Interlock System"
              className="mt-2 w-full rounded-lg border border-slate-300 p-3"
              disabled
            />
          </div>

          <div className="mt-5">
            <p className="font-medium text-slate-700">
              Operating Mode
            </p>
            <input
              type="text"
              value="Automatic"
              className="mt-2 w-full rounded-lg border border-slate-300 p-3"
              disabled
              readOnly
            />
          </div>
        </div>
      </div>
    </main>
  );
}
