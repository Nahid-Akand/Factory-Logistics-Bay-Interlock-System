
import type { ReactNode } from "react";

type DashboardLayoutProps = {
  children: ReactNode;
};

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-100">
      <main className="mx-auto w-full max-w-7xl p-6">
        {children}
      </main>
    </div>
  );
}
