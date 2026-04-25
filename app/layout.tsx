import type { Metadata } from "next";

import "@/app/globals.css";

export const metadata: Metadata = {
  title: "VA Dashboard",
  description: "Multi-tenant Voice Agent SaaS for service businesses"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
