
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Factory Interlock System",
  description: "Factory Logistics and Bay Interlock Management System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
